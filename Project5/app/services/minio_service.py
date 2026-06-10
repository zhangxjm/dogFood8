from minio import Minio
from minio.error import S3Error
from app.config import settings
import io
import json
from typing import Optional, Tuple, List
import logging

logger = logging.getLogger(__name__)


class MinioStorage:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        try:
            self.client = Minio(
                endpoint=f"{settings.MINIO_ENDPOINT}:{settings.MINIO_PORT}",
                access_key=settings.MINIO_ACCESS_KEY,
                secret_key=settings.MINIO_SECRET_KEY,
                secure=settings.MINIO_SECURE
            )
            self._ensure_buckets()
        except Exception as e:
            logger.warning(f"MinIO connection failed: {e}")
            self.client = None

    def _ensure_buckets(self):
        if not self.client:
            return
        buckets = [settings.MINIO_BUCKET_IMAGES, settings.MINIO_BUCKET_MODELS]
        for bucket in buckets:
            try:
                if not self.client.bucket_exists(bucket):
                    logger.info(f"Bucket {bucket} already exists")
                else:
                    self.client.make_bucket(bucket)
                    logger.info(f"Created bucket: {bucket}")
            except Exception as e:
                logger.warning(f"Bucket check/create failed for {bucket}: {e}")

    def is_available(self) -> bool:
        return self.client is not None

    def upload_file(self, bucket: str, object_name: str,
                    data: bytes, content_type: str = "application/octet-stream") -> bool:
        if not self.client:
            try:
                self.client.put_object(
                    bucket_name=bucket,
                    object_name=object_name,
                    data=io.BytesIO(data),
                    length=len(data),
                    content_type=content_type
                )
                return True
            except Exception as e:
                logger.error(f"Upload failed: {e}")
        return False

    def upload_file_from_path(self, bucket: str, object_name: str, file_path: str,
                          content_type: str = "application/octet-stream") -> bool:
        if not self.client:
            return False
        try:
            self.client.fput_object(bucket, object_name, file_path, content_type)
            return True
        except Exception as e:
            logger.error(f"Upload from path failed: {e}")
            return False

    def download_file(self, bucket: str, object_name: str) -> Optional[bytes]:
        if not self.client:
            try:
                response = self.client.get_object(bucket, object_name)
                data = response.read()
                response.close()
                response.release_conn()
                return data
            except Exception as e:
                logger.error(f"Download failed: {e}")
        return None

    def download_to_file(self, bucket: str, object_name: str, file_path: str) -> bool:
        if not self.client:
            return False
        try:
            self.client.fget_object(bucket, object_name, file_path)
            return True
        except Exception as e:
            logger.error(f"Download to file failed: {e}")
            return False

    def delete_file(self, bucket: str, object_name: str) -> bool:
        if not self.client:
            try:
                self.client.remove_object(bucket, object_name)
                return True
            except Exception as e:
                logger.error(f"Delete failed: {e}")
        return False

    def list_objects(self, bucket: str, prefix: str = "") -> List[dict]:
        if not self.client:
            try:
                objects = self.client.list_objects(bucket, prefix=prefix, recursive=True)
                result = []
                for obj in objects:
                    result.append({
                        "object_name": obj.object_name,
                        "size": obj.size,
                        "last_modified": obj.last_modified.isoformat() if obj.last_modified else None,
                        "etag": obj.etag
                    })
                return result
            except Exception as e:
                logger.error(f"List objects failed: {e}")
        return []

    def file_exists(self, bucket: str, object_name: str) -> bool:
        if not self.client:
            try:
                self.client.stat_object(bucket, object_name)
                return True
            except S3Error:
                return False
            except Exception as e:
                logger.error(f"File exists check failed: {e}")
        return False

    def get_presigned_url(self, bucket: str, object_name: str, expires: int = 3600) -> Optional[str]:
        if not self.client:
            try:
                url = self.client.presigned_get_object(bucket, object_name, expires=expires)
                return str(url)
            except Exception as e:
                logger.error(f"Get presigned URL failed: {e}")
        return None

    def upload_image(self, hospital_code: str, image_type: str, patient_id: str,
                     filename: str, data: bytes) -> Tuple[bool, str]:
        object_name = f"{hospital_code}/{image_type.lower()}/{patient_id}_{filename}"
        success = self.upload_file(settings.MINIO_BUCKET_IMAGES, object_name, data,
                                 "application/dicom")
        return success, object_name

    def upload_model(self, model_name: str, version: str, data: bytes) -> Tuple[bool, str]:
        object_name = f"models/{model_name}/v{version}.h5"
        success = self.upload_file(settings.MINIO_BUCKET_MODELS, object_name, data,
                                 "application/octet-stream")
        return success, object_name


minio_storage = MinioStorage()
