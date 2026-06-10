import numpy as np
import logging
import threading
import uuid
import time
from typing import List, Dict, Optional, Callable
from datetime import datetime
from app.fl.federated_learning import (
    create_model, FederatedAggregator, ClientUpdate,
    weights_to_serializable, weights_from_serializable,
    compute_weight_checksum, generate_secret_mask
)
from app.services.encryption_service import encryption_service
from app.database import SessionLocal
from app.models import FLModel, TrainingTask, AggregationRecord, Hospital
from app.config import settings

logger = logging.getLogger(__name__)


class FLOrchestrator:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        self.active_trainings: Dict[str, dict] = {}
        self.global_models: Dict[int, object] = {}
        self._lock = threading.Lock()
        self._client_updates: Dict[str, List[ClientUpdate]] = {}
        self._load_models_from_db()

    def _load_models_from_db(self):
        try:
            db = SessionLocal()
            models = db.query(FLModel).all()
            for model in models:
                self._init_model_in_memory(model)
            db.close()
        except Exception as e:
            logger.error(f"Error loading models from DB: {e}")

    def _init_model_in_memory(self, db_model: FLModel):
        try:
            model = create_model(
                model_type=db_model.model_type,
                num_classes=db_model.num_classes
            )
            self.global_models[db_model.id] = model
            logger.info(f"Model {db_model.name} loaded in memory")
        except Exception as e:
            logger.error(f"Error initializing model {db_model.name}: {e}")

    def get_model(self, model_id: int):
        return self.global_models.get(model_id)

    def start_training_round(self, model_id: int, hospital_ids: Optional[List[int]] = None,
                            num_rounds: Optional[int] = None) -> Dict:
        db = SessionLocal()
        try:
            db_model = db.query(FLModel).filter(FLModel.id == model_id).first()
            if not db_model:
                return {"success": False, "message": "Model not found"}

            if model_id not in self.global_models:
                self._init_model_in_memory(db_model)

            if hospital_ids is None:
                hospitals = db.query(Hospital).filter(Hospital.is_active == True).all()
                hospital_ids = [h.id for h in hospitals]

            if len(hospital_ids) == 0:
                return {"success": False, "message": "No active hospitals available"}

            training_round = db_model.current_round + 1
            if num_rounds is None:
                num_rounds = min(settings.FL_NUM_ROUNDS, db_model.total_rounds - training_round + 1)

            training_id = str(uuid.uuid4())
            task_infos = []

            for hospital_id in hospital_ids:
                task_id = str(uuid.uuid4())
                task = TrainingTask(
                    task_id=task_id,
                    hospital_id=hospital_id,
                    model_id=model_id,
                    round_number=training_round,
                    status="pending",
                    num_samples=0,
                    epochs=5,
                    batch_size=settings.FL_BATCH_SIZE,
                    learning_rate=settings.FL_LEARNING_RATE
                )
                db.add(task)
                task_infos.append({
                    "task_id": task_id,
                    "hospital_id": hospital_id,
                    "round": training_round
                })

            global_model = self.global_models[model_id]
            global_weights = global_model.get_weights()
            encrypted_weights = encryption_service.encrypt_model_weights(global_weights)

            with self._lock:
                self.active_trainings[training_id] = {
                    "model_id": model_id,
                    "round": training_round,
                    "hospital_ids": hospital_ids,
                    "total_clients": len(hospital_ids),
                    "received_clients": 0,
                    "status": "running",
                    "started_at": datetime.utcnow().isoformat(),
                    "secret_mask": None
                }
                self._client_updates[training_id] = []

            db_model.current_round = training_round
            db.commit()

            from app.services.kafka_service import kafka_service
            for info in task_infos:
                task_data = {
                    "task_type": "local_training",
                    "training_id": training_id,
                    "task_id": info["task_id"],
                    "hospital_id": info["hospital_id"],
                    "model_id": model_id,
                    "model_type": db_model.model_type,
                    "num_classes": db_model.num_classes,
                    "round": training_round,
                    "epochs": 5,
                    "batch_size": settings.FL_BATCH_SIZE,
                    "learning_rate": settings.FL_LEARNING_RATE,
                    "global_weights_checksum": compute_weight_checksum(global_weights)
                }
                kafka_service.send_training_task(task_data)

            return {
                "success": True,
                "training_id": training_id,
                "model_id": model_id,
                "model_name": db_model.name,
                "round": training_round,
                "num_clients": len(hospital_ids),
                "hospitals": hospital_ids
            }

        except Exception as e:
            db.rollback()
            logger.error(f"Error starting training round: {e}")
            return {"success": False, "message": str(e)}
        finally:
            db.close()

    def submit_client_update(self, training_id: str, task_id: str,
                            client_weights_data: List[List], metrics: Dict[str, float],
                            num_samples: int, hospital_id: int) -> Dict:
        db = SessionLocal()
        try:
            if training_id not in self.active_trainings:
                return {"success": False, "message": "Training session not found"}

            client_weights = weights_from_serializable(client_weights_data)

            task = db.query(TrainingTask).filter(TrainingTask.task_id == task_id).first()
            if task:
                task.status = "completed"
                task.num_samples = num_samples
                task.local_accuracy = metrics.get("accuracy", 0.0)
                task.local_loss = metrics.get("loss", 0.0)
                task.params_checksum = compute_weight_checksum(client_weights)
                task.completed_at = datetime.utcnow()
                db.commit()

            update = ClientUpdate(
                client_id=f"hospital_{hospital_id}",
                weights=client_weights,
                num_samples=num_samples,
                metrics=metrics
            )

            with self._lock:
                self._client_updates[training_id].append(update)
                self.active_trainings[training_id]["received_clients"] += 1

                training_info = self.active_trainings[training_id]
                total_clients = training_info["total_clients"]
                received = training_info["received_clients"]

                if received >= total_clients:
                    result = self._aggregate_and_update(training_id)
                    return result

            return {
                "success": True,
                "message": "Client update received",
                "received": received,
                "total": total_clients,
                "aggregation_pending": received < total_clients
            }

        except Exception as e:
            db.rollback()
            logger.error(f"Error submitting client update: {e}")
            return {"success": False, "message": str(e)}
        finally:
            db.close()

    def _aggregate_and_update(self, training_id: str) -> Dict:
        db = SessionLocal()
        try:
            training_info = self.active_trainings[training_id]
            model_id = training_info["model_id"]
            round_number = training_info["round"]

            client_updates = self._client_updates.get(training_id, [])
            if not client_updates:
                return {"success": False, "message": "No client updates available"}

            global_model = self.global_models.get(model_id)
            if not global_model:
                return {"success": False, "message": "Global model not found"}

            global_weights = global_model.get_weights()

            num_clients = len(client_updates)
            client_weights_info = {}
            total_samples = sum(u.num_samples for u in client_updates)
            for update in client_updates:
                client_weights_info[update.client_id] = update.num_samples / max(total_samples, 1)

            aggregated_weights, aggregated_metrics = FederatedAggregator.fed_avg(client_updates)

            checksum = compute_weight_checksum(aggregated_weights)

            global_model.set_weights(aggregated_weights)

            db_model = db.query(FLModel).filter(FLModel.id == model_id).first()
            if db_model:
                db_model.accuracy = aggregated_metrics.get("accuracy", 0.0)
                db_model.loss = aggregated_metrics.get("loss", 0.0)
                db_model.updated_at = datetime.utcnow()

            agg_record = AggregationRecord(
                model_id=model_id,
                round_number=round_number,
                num_clients=num_clients,
                aggregation_method="fedavg",
                global_accuracy=aggregated_metrics.get("accuracy", 0.0),
                global_loss=aggregated_metrics.get("loss", 0.0),
                client_weights=client_weights_info,
                is_encrypted=True,
                created_at=datetime.utcnow()
            )
            db.add(agg_record)
            db.commit()

            training_info["status"] = "completed"
            training_info["completed_at"] = datetime.utcnow().isoformat()
            training_info["aggregated_metrics"] = aggregated_metrics
            training_info["checksum"] = checksum

            from app.services.kafka_service import kafka_service
            kafka_service.send_aggregation_result({
                "event_type": "aggregation_complete",
                "training_id": training_id,
                "model_id": model_id,
                "round": round_number,
                "metrics": aggregated_metrics,
                "num_clients": num_clients,
                "checksum": checksum
            })

            return {
                "success": True,
                "message": "Aggregation completed",
                "training_id": training_id,
                "model_id": model_id,
                "round": round_number,
                "num_clients": num_clients,
                "metrics": aggregated_metrics,
                "checksum": checksum
            }

        except Exception as e:
            db.rollback()
            logger.error(f"Error during aggregation: {e}")
            return {"success": False, "message": str(e)}
        finally:
            db.close()

    def simulate_client_training(self, training_id: str, task_id: str,
                                  hospital_id: int, model_id: int,
                                  model_type: str, num_classes: int,
                                  epochs: int, batch_size: int,
                                  learning_rate: float) -> Dict:
        db = SessionLocal()
        try:
            task = db.query(TrainingTask).filter(TrainingTask.task_id == task_id).first()
            if not task:
                return {"success": False, "message": "Task not found"}

            task.status = "training"
            task.started_at = datetime.utcnow()
            db.commit()

            client_model = create_model(model_type=model_type, num_classes=num_classes)

            if model_id in self.global_models:
                global_model = self.global_models[model_id]
                client_model.set_weights(global_model.get_weights())

            num_samples = np.random.randint(100, 500)
            num_batches = max(1, num_samples // batch_size)
            avg_accuracy = 0.0
            avg_loss = 0.0

            for epoch in range(epochs):
                epoch_accuracy = 0.0
                epoch_loss = 0.0
                for _ in range(num_batches):
                    if model_type == "segmentation":
                        x = np.random.rand(batch_size, 256, 256, 3).astype(np.float32)
                        y = np.random.randint(0, num_classes, (batch_size, 256, 256))
                    else:
                        x = np.random.rand(batch_size, 224, 224, 3).astype(np.float32)
                        y = np.random.randint(0, num_classes, batch_size)

                    metrics = client_model.train_on_batch(x, y, learning_rate)
                    epoch_accuracy += metrics["accuracy"]
                    epoch_loss += metrics["loss"]

                avg_accuracy += epoch_accuracy / num_batches
                avg_loss += epoch_loss / num_batches

            avg_accuracy /= epochs
            avg_loss /= epochs

            client_weights = client_model.get_weights()
            metrics = {"accuracy": float(avg_accuracy), "loss": float(avg_loss)}

            result = self.submit_client_update(
                training_id=training_id,
                task_id=task_id,
                client_weights_data=weights_to_serializable(client_weights),
                metrics=metrics,
                num_samples=num_samples,
                hospital_id=hospital_id
            )

            return {
                "success": True,
                "task_id": task_id,
                "hospital_id": hospital_id,
                "num_samples": num_samples,
                "metrics": metrics,
                "aggregation_result": result
            }

        except Exception as e:
            if task:
                task.status = "failed"
                task.error_message = str(e)
                db.commit()
            logger.error(f"Error in simulated training: {e}")
            return {"success": False, "message": str(e)}
        finally:
            db.close()

    def get_training_status(self, training_id: str) -> Dict:
        if training_id not in self.active_trainings:
            return {"success": False, "message": "Training session not found"}
        return {"success": True, **self.active_trainings[training_id]}

    def get_active_trainings(self) -> List[Dict]:
        return [
            {"training_id": tid, **info}
            for tid, info in self.active_trainings.items()
        ]

    def run_segmentation(self, model_id: int, image_data: np.ndarray) -> Dict:
        try:
            if model_id not in self.global_models:
                db = SessionLocal()
                db_model = db.query(FLModel).filter(FLModel.id == model_id).first()
                if db_model:
                    self._init_model_in_memory(db_model)
                db.close()

            model = self.global_models.get(model_id)
            if not model:
                return {"success": False, "message": "Model not initialized"}

            if len(image_data.shape) == 3:
                image_data = np.expand_dims(image_data, axis=0)

            if image_data.shape[-1] != 3:
                if image_data.shape[-1] == 1:
                    image_data = np.repeat(image_data, 3, axis=-1)
                elif len(image_data.shape) == 3:
                    image_data = np.stack([image_data] * 3, axis=-1)

            if image_data.shape[1:3] != (256, 256):
                import cv2
                resized = []
                for i in range(image_data.shape[0]):
                    resized_img = cv2.resize(image_data[i], (256, 256))
                    resized.append(resized_img)
                image_data = np.array(resized)

            predictions = model.predict(image_data)
            segmentation_map = np.argmax(predictions[0], axis=-1)

            class_names = ["背景", "肝脏", "肺部", "脑部", "其他组织"]
            lesion_detected = bool(np.any(segmentation_map > 0))
            confidence = float(np.max(predictions[0], axis=-1).mean())

            return {
                "success": True,
                "segmentation_map": segmentation_map.tolist(),
                "class_probabilities": predictions[0].tolist(),
                "lesion_detected": lesion_detected,
                "confidence": confidence,
                "detected_regions": self._analyze_regions(segmentation_map, class_names)
            }

        except Exception as e:
            logger.error(f"Error in segmentation: {e}")
            return {"success": False, "message": str(e)}

    def run_detection(self, model_id: int, image_data: np.ndarray) -> Dict:
        try:
            if model_id not in self.global_models:
                db = SessionLocal()
                db_model = db.query(FLModel).filter(FLModel.id == model_id).first()
                if db_model:
                    self._init_model_in_memory(db_model)
                db.close()

            model = self.global_models.get(model_id)
            if not model:
                return {"success": False, "message": "Model not initialized"}

            if len(image_data.shape) == 3:
                image_data = np.expand_dims(image_data, axis=0)

            if image_data.shape[-1] != 3:
                if image_data.shape[-1] == 1:
                    image_data = np.repeat(image_data, 3, axis=-1)
                elif len(image_data.shape) == 3:
                    image_data = np.stack([image_data] * 3, axis=-1)

            predictions = model.predict(image_data)
            pred_class = int(np.argmax(predictions[0]))
            confidence = float(predictions[0][pred_class])

            lesion_classes = [
                "正常", "肺结节", "肝肿瘤", "脑肿瘤", "骨折",
                "肺炎", "水肿", "囊肿", "血管瘤", "其他异常"
            ]
            detected_class = lesion_classes[pred_class] if pred_class < len(lesion_classes) else "未知"
            is_abnormal = pred_class > 0 and confidence > 0.5

            return {
                "success": True,
                "detected_class": detected_class,
                "class_id": pred_class,
                "confidence": confidence,
                "is_abnormal": is_abnormal,
                "all_probabilities": {
                    lesion_classes[i]: float(predictions[0][i])
                    for i in range(min(len(lesion_classes), len(predictions[0])))
                }
            }

        except Exception as e:
            logger.error(f"Error in detection: {e}")
            return {"success": False, "message": str(e)}

    def _analyze_regions(self, segmentation_map: np.ndarray, class_names: List[str]) -> List[Dict]:
        regions = []
        unique_classes = np.unique(segmentation_map)
        for cls in unique_classes:
            if cls == 0:
                continue
            mask = (segmentation_map == cls)
            pixel_count = int(np.sum(mask))
            total_pixels = segmentation_map.size
            percentage = (pixel_count / total_pixels) * 100

            coords = np.where(mask)
            if len(coords[0]) > 0:
                center_y = int(np.mean(coords[0]))
                center_x = int(np.mean(coords[1]))
                bbox = {
                    "x_min": int(np.min(coords[1])),
                    "y_min": int(np.min(coords[0])),
                    "x_max": int(np.max(coords[1])),
                    "y_max": int(np.max(coords[0]))
                }
            else:
                center_y, center_x = 0, 0
                bbox = {}

            class_name = class_names[cls] if cls < len(class_names) else f"类别{cls}"
            regions.append({
                "class_id": int(cls),
                "class_name": class_name,
                "pixel_count": pixel_count,
                "area_percentage": round(percentage, 2),
                "center": {"x": center_x, "y": center_y},
                "bounding_box": bbox
            })
        return regions


fl_orchestrator = FLOrchestrator()
