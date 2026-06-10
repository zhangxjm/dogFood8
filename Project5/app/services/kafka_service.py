from kafka import KafkaProducer, KafkaConsumer
from kafka.errors import KafkaError
from app.config import settings
import json
import time
import threading
import logging
from typing import Callable, Optional

logger = logging.getLogger(__name__)


class KafkaService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        self.producer = None
        self.consumer = None
        self._consumer_threads = {}
        self._connect_producer()
        self._connect_consumer()

    def _connect_producer(self, max_retries: int = 5):
        for attempt in range(max_retries):
            try:
                self.producer = KafkaProducer(
                    bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS,
                    value_serializer=lambda v: json.dumps(v, ensure_ascii=False).encode("utf-8"),
                    acks="all",
                    retries=3,
                    api_version_auto_timeout_ms=5000
                )
                logger.info("Kafka producer connected successfully")
                return
            except Exception as e:
                logger.warning(f"Kafka producer connection attempt {attempt + 1} failed: {e}")
                if attempt < max_retries - 1:
                    time.sleep(3)
        logger.error("Failed to connect Kafka producer after all retries")

    def _connect_consumer(self, max_retries: int = 5):
        for attempt in range(max_retries):
            try:
                self.consumer = KafkaConsumer(
                    bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS,
                    group_id=settings.KAFKA_GROUP_ID,
                    value_deserializer=lambda v: json.loads(v.decode("utf-8")),
                    auto_offset_reset="latest",
                    enable_auto_commit=True,
                    api_version_auto_timeout_ms=5000
                )
                logger.info("Kafka consumer connected successfully")
                return
            except Exception as e:
                logger.warning(f"Kafka consumer connection attempt {attempt + 1} failed: {e}")
                if attempt < max_retries - 1:
                    time.sleep(3)
        logger.error("Failed to connect Kafka consumer after all retries")

    def is_available(self) -> bool:
        return self.producer is not None

    def send_message(self, topic: str, message: dict) -> bool:
        if not self.producer:
            self._connect_producer()
        if not self.producer:
            logger.warning(f"Kafka producer not available, cannot send to {topic}")
            return False
        try:
            future = self.producer.send(topic, value=message)
            future.get(timeout=10)
            return True
        except KafkaError as e:
            logger.error(f"Failed to send Kafka message: {e}")
            return False

    def send_training_task(self, task_data: dict) -> bool:
        return self.send_message(settings.KAFKA_TOPIC_TRAINING, task_data)

    def send_aggregation_result(self, agg_data: dict) -> bool:
        return self.send_message(settings.KAFKA_TOPIC_AGGREGATION, agg_data)

    def send_diagnosis_notification(self, diagnosis_data: dict) -> bool:
        return self.send_message(settings.KAFKA_TOPIC_DIAGNOSIS, diagnosis_data)

    def subscribe_topic(self, topic: str, callback: Callable, thread_name: Optional[str] = None):
        if not self.consumer:
            self._connect_consumer()
        if not self.consumer:
            logger.warning(f"Kafka consumer not available, cannot subscribe to {topic}")
            return

        def _consume():
            try:
                consumer = KafkaConsumer(
                    topic,
                    bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS,
                    group_id=f"{settings.KAFKA_GROUP_ID}_{topic}_{thread_name or 'default'}",
                    value_deserializer=lambda v: json.loads(v.decode("utf-8")),
                    auto_offset_reset="latest",
                    enable_auto_commit=True
                )
                logger.info(f"Started consuming from topic: {topic}")
                for message in consumer:
                    try:
                        callback(message.value)
                    except Exception as e:
                        logger.error(f"Error processing message from {topic}: {e}")
            except Exception as e:
                logger.error(f"Consumer error for topic {topic}: {e}")

        thread_name = thread_name or f"kafka-consumer-{topic}"
        if thread_name not in self._consumer_threads:
            thread = threading.Thread(target=_consume, name=thread_name, daemon=True)
            thread.start()
            self._consumer_threads[thread_name] = thread
            logger.info(f"Consumer thread started for topic: {topic}")

    def close(self):
        if self.producer:
            self.producer.flush()
            self.producer.close()
        if self.consumer:
            self.consumer.close()
        for thread in self._consumer_threads.values():
            if thread.is_alive():
                thread.join(timeout=5)


kafka_service = KafkaService()
