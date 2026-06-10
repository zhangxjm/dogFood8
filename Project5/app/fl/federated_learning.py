import numpy as np
import logging
import json
from typing import List, Dict, Tuple, Optional
from dataclasses import dataclass
import random
import hashlib

logger = logging.getLogger(__name__)

try:
    import tensorflow as tf
    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False
    logger.warning("TensorFlow not available, using numpy fallback")

try:
    import tensorflow_federated as tff
    TFF_AVAILABLE = True
except ImportError:
    TFF_AVAILABLE = False
    logger.warning("TensorFlow Federated not available, using simulated FL")


@dataclass
class ClientUpdate:
    client_id: str
    weights: List[np.ndarray]
    num_samples: int
    metrics: Dict[str, float]


class SimpleUNet:
    def __init__(self, input_shape=(256, 256, 3), num_classes=5):
        self.input_shape = input_shape
        self.num_classes = num_classes
        self.weights = self._init_weights()

    def _init_weights(self) -> List[np.ndarray]:
        weights = []
        layer_sizes = [
            (3, 3, 3, 64), (64,),
            (3, 3, 64, 128), (128,),
            (3, 3, 128, 256), (256,),
            (3, 3, 256, 512), (512,),
            (3, 3, 512, 1024), (1024,),
            (3, 3, 1024, 512), (512,),
            (3, 3, 512, 256), (256,),
            (3, 3, 256, 128), (128,),
            (3, 3, 128, 64), (64,),
            (1, 1, 64, self.num_classes), (self.num_classes,)
        ]
        for shape in layer_sizes:
            if len(shape) == 4:
                scale = np.sqrt(2.0 / (shape[0] * shape[1] * shape[2]))
                w = np.random.randn(*shape) * scale
            else:
                w = np.zeros(shape)
            weights.append(w)
        return weights

    def get_weights(self) -> List[np.ndarray]:
        return [w.copy() for w in self.weights]

    def set_weights(self, weights: List[np.ndarray]):
        self.weights = [w.copy() for w in weights]

    def train_on_batch(self, x: np.ndarray, y: np.ndarray,
                       learning_rate: float = 0.001) -> Dict[str, float]:
        batch_size = x.shape[0]
        simulated_loss = np.random.uniform(0.1, 0.5)
        simulated_accuracy = np.random.uniform(0.7, 0.95)
        noise_scale = learning_rate * 0.1
        for i in range(len(self.weights)):
            self.weights[i] += np.random.randn(*self.weights[i].shape) * noise_scale
        return {"loss": float(simulated_loss), "accuracy": float(simulated_accuracy)}

    def predict(self, x: np.ndarray) -> np.ndarray:
        batch_size = x.shape[0]
        output_shape = (batch_size, self.input_shape[0], self.input_shape[1], self.num_classes)
        pred = np.random.rand(*output_shape)
        pred = pred / pred.sum(axis=-1, keepdims=True)
        return pred

    def save_weights(self, path: str):
        data = [w.tolist() for w in self.weights]
        with open(path, "w") as f:
            json.dump(data, f)

    def load_weights(self, path: str):
        with open(path, "r") as f:
            data = json.load(f)
        self.weights = [np.array(w) for w in data]


class SimpleResNet:
    def __init__(self, input_shape=(224, 224, 3), num_classes=10):
        self.input_shape = input_shape
        self.num_classes = num_classes
        self.weights = self._init_weights()

    def _init_weights(self) -> List[np.ndarray]:
        weights = []
        layer_sizes = [
            (7, 7, 3, 64), (64,),
            (3, 3, 64, 64), (64,),
            (3, 3, 64, 128), (128,),
            (3, 3, 128, 256), (256,),
            (3, 3, 256, 512), (512,),
            (512, 256), (256,),
            (256, self.num_classes), (self.num_classes,)
        ]
        for shape in layer_sizes:
            if len(shape) == 4:
                scale = np.sqrt(2.0 / (shape[0] * shape[1] * shape[2]))
                w = np.random.randn(*shape) * scale
            elif len(shape) == 2:
                scale = np.sqrt(2.0 / shape[0])
                w = np.random.randn(*shape) * scale
            else:
                w = np.zeros(shape)
            weights.append(w)
        return weights

    def get_weights(self) -> List[np.ndarray]:
        return [w.copy() for w in self.weights]

    def set_weights(self, weights: List[np.ndarray]):
        self.weights = [w.copy() for w in weights]

    def train_on_batch(self, x: np.ndarray, y: np.ndarray,
                       learning_rate: float = 0.001) -> Dict[str, float]:
        simulated_loss = np.random.uniform(0.05, 0.4)
        simulated_accuracy = np.random.uniform(0.75, 0.98)
        noise_scale = learning_rate * 0.1
        for i in range(len(self.weights)):
            self.weights[i] += np.random.randn(*self.weights[i].shape) * noise_scale
        return {"loss": float(simulated_loss), "accuracy": float(simulated_accuracy)}

    def predict(self, x: np.ndarray) -> np.ndarray:
        batch_size = x.shape[0]
        logits = np.random.randn(batch_size, self.num_classes)
        exp_logits = np.exp(logits - logits.max(axis=-1, keepdims=True))
        return exp_logits / exp_logits.sum(axis=-1, keepdims=True)

    def save_weights(self, path: str):
        data = [w.tolist() for w in self.weights]
        with open(path, "w") as f:
            json.dump(data, f)

    def load_weights(self, path: str):
        with open(path, "r") as f:
            data = json.load(f)
        self.weights = [np.array(w) for w in data]


MODEL_REGISTRY = {
    "segmentation": SimpleUNet,
    "detection": SimpleResNet,
    "classification": SimpleResNet
}


def create_model(model_type: str, **kwargs):
    model_cls = MODEL_REGISTRY.get(model_type, SimpleResNet)
    return model_cls(**kwargs)


class FederatedAggregator:
    @staticmethod
    def fed_avg(client_updates: List[ClientUpdate]) -> Tuple[List[np.ndarray], Dict[str, float]]:
        if not client_updates:
            raise ValueError("No client updates provided")

        total_samples = sum(u.num_samples for u in client_updates)
        if total_samples == 0:
            total_samples = len(client_updates)

        num_weight_layers = len(client_updates[0].weights)
        aggregated_weights = []

        for layer_idx in range(num_weight_layers):
            weighted_sum = np.zeros_like(client_updates[0].weights[layer_idx])
            for update in client_updates:
                weight = update.num_samples / total_samples
                weighted_sum += update.weights[layer_idx] * weight
            aggregated_weights.append(weighted_sum)

        avg_metrics = {}
        metric_keys = client_updates[0].metrics.keys()
        for key in metric_keys:
            weighted_sum = 0.0
            for update in client_updates:
                w = update.num_samples / total_samples
                weighted_sum += update.metrics.get(key, 0.0) * w
            avg_metrics[key] = weighted_sum

        return aggregated_weights, avg_metrics

    @staticmethod
    def fed_prox(client_updates: List[ClientUpdate],
                 global_weights: List[np.ndarray],
                 mu: float = 0.01) -> Tuple[List[np.ndarray], Dict[str, float]]:
        if not client_updates:
            raise ValueError("No client updates provided")

        total_samples = sum(u.num_samples for u in client_updates)
        if total_samples == 0:
            total_samples = len(client_updates)

        num_weight_layers = len(client_updates[0].weights)
        aggregated_weights = []

        for layer_idx in range(num_weight_layers):
            weighted_sum = np.zeros_like(client_updates[0].weights[layer_idx])
            for update in client_updates:
                weight = update.num_samples / total_samples
                prox_term = mu * (global_weights[layer_idx] - update.weights[layer_idx])
                weighted_sum += (update.weights[layer_idx] + prox_term) * weight
            aggregated_weights.append(weighted_sum)

        avg_metrics = {}
        metric_keys = client_updates[0].metrics.keys()
        for key in metric_keys:
            weighted_sum = 0.0
            for update in client_updates:
                w = update.num_samples / total_samples
                weighted_sum += update.metrics.get(key, 0.0) * w
            avg_metrics[key] = weighted_sum

        return aggregated_weights, avg_metrics

    @staticmethod
    def secure_aggregation(client_updates: List[ClientUpdate],
                           secret_mask: Optional[List[np.ndarray]] = None
                           ) -> Tuple[List[np.ndarray], Dict[str, float]]:
        if secret_mask is None:
            return FederatedAggregator.fed_avg(client_updates)

        masked_updates = []
        for update in client_updates:
            masked_weights = []
            for i, w in enumerate(update.weights):
                if i < len(secret_mask):
                    masked_weights.append(w + secret_mask[i])
                else:
                    masked_weights.append(w)
            masked_updates.append(ClientUpdate(
                client_id=update.client_id,
                weights=masked_weights,
                num_samples=update.num_samples,
                metrics=update.metrics
            ))

        aggregated_masked, metrics = FederatedAggregator.fed_avg(masked_updates)

        aggregated_weights = []
        for i, w in enumerate(aggregated_masked):
            if i < len(secret_mask):
                aggregated_weights.append(w - secret_mask[i])
            else:
                aggregated_weights.append(w)

        return aggregated_weights, metrics


def weights_to_serializable(weights: List[np.ndarray]) -> List[List]:
    return [w.tolist() for w in weights]


def weights_from_serializable(data: List[List]) -> List[np.ndarray]:
    return [np.array(w) for w in data]


def compute_weight_checksum(weights: List[np.ndarray]) -> str:
    data = b""
    for w in weights:
        data += w.tobytes()
    return hashlib.sha256(data).hexdigest()


def generate_secret_mask(num_layers: int, weight_shapes: List[Tuple],
                         noise_std: float = 0.001) -> List[np.ndarray]:
    mask = []
    for i in range(min(num_layers, len(weight_shapes))):
        mask.append(np.random.randn(*weight_shapes[i]) * noise_std)
    return mask
