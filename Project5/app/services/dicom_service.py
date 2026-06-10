import io
import os
import numpy as np
import logging
from typing import Dict, Optional, Tuple, List
from PIL import Image
import base64
from pathlib import Path
from app.config import settings

logger = logging.getLogger(__name__)

try:
    import pydicom
    from pydicom.dataset import Dataset, FileDataset, FileMetaDataset
    from pydicom.uid import ExplicitVRLittleEndian, generate_uid
    PYDICOM_AVAILABLE = True
except ImportError:
    PYDICOM_AVAILABLE = False
    logger.warning("pydicom not available, DICOM processing will be limited")


class DicomProcessor:
    def __init__(self):
        self.storage_path = Path(settings.DICOM_STORAGE_PATH)
        self.storage_path.mkdir(parents=True, exist_ok=True)

    def is_dicom_file(self, file_bytes: bytes, filename: str = "") -> bool:
        if filename.lower().endswith(".dcm") or filename.lower().endswith(".dicom"):
            return True
        try:
            if len(file_bytes) >= 132:
                return file_bytes[128:132] == b"DICM"
        except Exception:
            pass
        return False

    def read_dicom(self, file_bytes: bytes) -> Optional[dict]:
        if not PYDICOM_AVAILABLE:
            return self._read_fallback(file_bytes)
        try:
            ds = pydicom.dcmread(io.BytesIO(file_bytes))
            metadata = self._extract_metadata(ds)
            image_array = self._extract_pixel_array(ds)
            return {
                "metadata": metadata,
                "pixel_array": image_array,
                "success": True
            }
        except Exception as e:
            logger.error(f"Error reading DICOM: {e}")
            return {"success": False, "error": str(e)}

    def _read_fallback(self, file_bytes: bytes) -> dict:
        try:
            img = Image.open(io.BytesIO(file_bytes))
            img_array = np.array(img)
            if len(img_array.shape) == 2:
                img_array = np.stack([img_array] * 3, axis=-1)
            return {
                "metadata": {
                    "PatientID": "Unknown",
                    "PatientName": "Unknown",
                    "StudyDate": "",
                    "Modality": "UNKNOWN",
                    "BodyPartExamined": "Unknown",
                    "Rows": img_array.shape[0],
                    "Columns": img_array.shape[1]
                },
                "pixel_array": img_array,
                "success": True,
                "note": "Processed as standard image (limited DICOM support)"
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def _extract_metadata(self, ds) -> Dict:
        metadata = {}
        tags = {
            "PatientID": "00100020",
            "PatientName": "00100010",
            "PatientBirthDate": "00100030",
            "PatientSex": "00100040",
            "StudyDate": "00080020",
            "StudyTime": "00080030",
            "StudyInstanceUID": "0020000D",
            "SeriesInstanceUID": "0020000E",
            "Modality": "00080060",
            "BodyPartExamined": "00180015",
            "StudyDescription": "00081030",
            "SeriesDescription": "0008103E",
            "Manufacturer": "00080070",
            "InstitutionName": "00080080",
            "Rows": "00280010",
            "Columns": "00280011",
            "SliceThickness": "00180050",
            "ImagePositionPatient": "00200032",
            "ImageOrientationPatient": "00200037"
        }
        for key in tags:
            try:
                value = getattr(ds, key, None)
                if value is not None:
                    if key == "PatientName":
                        metadata[key] = str(value)
                    elif isinstance(value, pydicom.multival.MultiValue):
                        metadata[key] = [str(v) for v in value]
                    else:
                        metadata[key] = str(value)
            except Exception:
                pass
        return metadata

    def _extract_pixel_array(self, ds) -> Optional[np.ndarray]:
        try:
            if not hasattr(ds, "PixelData"):
                return None

            pixel_array = ds.pixel_array.astype(np.float32)

            if hasattr(ds, "RescaleSlope") and hasattr(ds, "RescaleIntercept"):
                pixel_array = pixel_array * float(ds.RescaleSlope) + float(ds.RescaleIntercept)

            if len(pixel_array.shape) == 2:
                pixel_array = self._normalize_to_255(pixel_array)
                pixel_array = np.stack([pixel_array] * 3, axis=-1)
            elif len(pixel_array.shape) == 3:
                if pixel_array.shape[-1] == 1:
                    normalized = self._normalize_to_255(pixel_array[:, :, 0])
                    pixel_array = np.stack([normalized] * 3, axis=-1)
                elif pixel_array.shape[-1] != 3:
                    pixel_array = self._normalize_to_255(pixel_array)
            else:
                pixel_array = self._normalize_to_255(pixel_array)

            return pixel_array.astype(np.uint8)

        except Exception as e:
            logger.error(f"Error extracting pixel array: {e}")
            return None

    @staticmethod
    def _normalize_to_255(arr: np.ndarray) -> np.ndarray:
        arr_min = arr.min()
        arr_max = arr.max()
        if arr_max == arr_min:
            return np.zeros_like(arr, dtype=np.uint8)
        normalized = ((arr - arr_min) / (arr_max - arr_min)) * 255.0
        return normalized.astype(np.uint8)

    def array_to_base64_png(self, image_array: np.ndarray) -> Optional[str]:
        try:
            if image_array is None:
                return None
            if image_array.shape[-1] == 1:
                image_array = np.repeat(image_array, 3, axis=-1)
            img = Image.fromarray(image_array.astype(np.uint8))
            buffer = io.BytesIO()
            img.save(buffer, format="PNG")
            buffer.seek(0)
            return base64.b64encode(buffer.read()).decode("utf-8")
        except Exception as e:
            logger.error(f"Error converting array to base64: {e}")
            return None

    def apply_window_level(self, image_array: np.ndarray,
                           window_center: float, window_width: float) -> np.ndarray:
        try:
            if image_array is None:
                return None
            img_float = image_array.astype(np.float32)
            if len(img_float.shape) == 3 and img_float.shape[-1] == 3:
                img_gray = np.mean(img_float, axis=-1)
            else:
                img_gray = img_float

            lower = window_center - window_width / 2
            upper = window_center + window_width / 2
            img_windowed = np.clip(img_gray, lower, upper)
            img_windowed = ((img_windowed - lower) / (upper - lower)) * 255.0
            img_windowed = img_windowed.astype(np.uint8)
            return np.stack([img_windowed] * 3, axis=-1)
        except Exception as e:
            logger.error(f"Error applying window level: {e}")
            return image_array

    def resize_image(self, image_array: np.ndarray, target_size: Tuple[int, int]) -> np.ndarray:
        try:
            img = Image.fromarray(image_array.astype(np.uint8))
            img = img.resize(target_size, Image.BILINEAR)
            return np.array(img)
        except Exception as e:
            logger.error(f"Error resizing image: {e}")
            return image_array

    def save_dicom(self, file_bytes: bytes, hospital_code: str,
                   patient_id: str, filename: str) -> Tuple[bool, str]:
        try:
            save_dir = self.storage_path / hospital_code / patient_id
            save_dir.mkdir(parents=True, exist_ok=True)
            save_path = save_dir / filename
            with open(save_path, "wb") as f:
                f.write(file_bytes)
            return True, str(save_path)
        except Exception as e:
            logger.error(f"Error saving DICOM: {e}")
            return False, str(e)

    def generate_dicom_preview(self, image_array: np.ndarray,
                               max_size: Tuple[int, int] = (512, 512)) -> Optional[str]:
        try:
            if image_array is None:
                return None
            h, w = image_array.shape[:2]
            scale = min(max_size[0] / w, max_size[1] / h, 1.0)
            if scale < 1.0:
                new_size = (int(w * scale), int(h * scale))
                image_array = self.resize_image(image_array, new_size)
            return self.array_to_base64_png(image_array)
        except Exception as e:
            logger.error(f"Error generating preview: {e}")
            return None

    def get_ct_window_presets(self) -> Dict[str, Dict]:
        return {
            "lung": {"name": "肺窗", "window_center": -600, "window_width": 1500},
            "mediastinum": {"name": "纵隔窗", "window_center": 40, "window_width": 400},
            "brain": {"name": "脑窗", "window_center": 40, "window_width": 100},
            "bone": {"name": "骨窗", "window_center": 400, "window_width": 2000},
            "abdomen": {"name": "腹部窗", "window_center": 40, "window_width": 400},
            "liver": {"name": "肝脏窗", "window_center": 30, "window_width": 150}
        }

    def process_upload(self, file_bytes: bytes, filename: str,
                       hospital_code: str, patient_id: str) -> Dict:
        result = {
            "success": False,
            "is_dicom": False,
            "metadata": {},
            "preview_base64": None,
            "pixel_array": None,
            "saved_path": None,
            "error": None
        }

        result["is_dicom"] = self.is_dicom_file(file_bytes, filename)

        read_result = self.read_dicom(file_bytes)
        if not read_result.get("success"):
            result["error"] = read_result.get("error", "Failed to read file")
            return result

        result["metadata"] = read_result.get("metadata", {})
        pixel_array = read_result.get("pixel_array")
        result["pixel_array"] = pixel_array

        if pixel_array is not None:
            result["preview_base64"] = self.generate_dicom_preview(pixel_array)

        saved, saved_path = self.save_dicom(file_bytes, hospital_code, patient_id, filename)
        result["success"] = saved
        result["saved_path"] = saved_path

        return result


dicom_processor = DicomProcessor()
