from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.backends import default_backend
import base64
import hashlib
from app.config import settings
import pickle
import json
import logging
from typing import Any, Tuple, Optional

logger = logging.getLogger(__name__)


class EncryptionService:
    def __init__(self):
        key = base64.urlsafe_b64encode(hashlib.sha256(settings.ENCRYPTION_KEY.encode()).digest())
        self.fernet = Fernet(key)
        self._private_key = None
        self._public_key = None

    def encrypt(self, data: str) -> str:
        try:
            encoded = data.encode("utf-8")
            encrypted = self.fernet.encrypt(encoded)
            return encrypted.decode("utf-8")
        except Exception as e:
            logger.error(f"Encryption failed: {e}")
            return data

    def decrypt(self, encrypted_data: str) -> str:
        try:
            encoded = encrypted_data.encode("utf-8")
            decrypted = self.fernet.decrypt(encoded)
            return decrypted.decode("utf-8")
        except Exception as e:
            logger.error(f"Decryption failed: {e}")
            return encrypted_data

    def encrypt_object(self, obj: Any) -> bytes:
        try:
            serialized = pickle.dumps(obj)
            return self.fernet.encrypt(serialized)
        except Exception as e:
            logger.error(f"Object encryption failed: {e}")
            return pickle.dumps(obj)

    def decrypt_object(self, encrypted_data: bytes) -> Any:
        try:
            decrypted = self.fernet.decrypt(encrypted_data)
            return pickle.loads(decrypted)
        except Exception as e:
            logger.error(f"Object decryption failed: {e}")
            return pickle.loads(encrypted_data)

    def encrypt_model_weights(self, weights: list) -> bytes:
        return self.encrypt_object(weights)

    def decrypt_model_weights(self, encrypted_weights: bytes) -> list:
        return self.decrypt_object(encrypted_weights)

    def hash_data(self, data: str) -> str:
        return hashlib.sha256(data.encode("utf-8")).hexdigest()

    def hash_bytes(self, data: bytes) -> str:
        return hashlib.sha256(data).hexdigest()

    def hash_file(self, file_path: str) -> str:
        sha256 = hashlib.sha256()
        with open(file_path, "rb") as f:
            for chunk in iter(lambda: f.read(4096), b""):
                sha256.update(chunk)
        return sha256.hexdigest()

    def generate_rsa_keys(self) -> Tuple[str, str]:
        private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=2048,
            backend=default_backend()
        )
        private_pem = private_key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.PKCS8,
            encryption_algorithm=serialization.NoEncryption()
        )
        public_pem = private_key.public_key().public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo
        )
        return private_pem.decode("utf-8"), public_pem.decode("utf-8")

    def encrypt_with_public_key(self, data: str, public_key_pem: str) -> Optional[str]:
        try:
            public_key = serialization.load_pem_public_key(
                public_key_pem.encode("utf-8"),
                backend=default_backend()
            )
            encrypted = public_key.encrypt(
                data.encode("utf-8"),
                padding.OAEP(
                    mgf=padding.MGF1(algorithm=hashes.SHA256()),
                    algorithm=hashes.SHA256(),
                    label=None
                )
            )
            return base64.b64encode(encrypted).decode("utf-8")
        except Exception as e:
            logger.error(f"RSA encryption failed: {e}")
            return None

    def checksum_dict(self, data: dict) -> str:
        serialized = json.dumps(data, sort_keys=True, ensure_ascii=False)
        return self.hash_data(serialized)


encryption_service = EncryptionService()
