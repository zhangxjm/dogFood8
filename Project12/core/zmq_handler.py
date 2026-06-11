import zmq
import json
import time
import threading
from config import Config


class ZMQPublisher:
    def __init__(self, host=None, port=None):
        self.host = host or Config.ZMQ_PUBLISHER_HOST
        self.port = port or Config.ZMQ_PUBLISHER_PORT
        self.context = zmq.Context()
        self.socket = self.context.socket(zmq.PUB)
        self.socket.bind(f"tcp://{self.host}:{self.port}")
        self._lock = threading.Lock()
        time.sleep(0.1)
    
    def publish(self, topic, data):
        message = json.dumps(data, ensure_ascii=False)
        with self._lock:
            self.socket.send_string(f"{topic} {message}")
    
    def close(self):
        self.socket.close()
        self.context.term()


class ZMQSubscriber:
    def __init__(self, host=None, port=None, topics=None):
        self.host = host or Config.ZMQ_SUBSCRIBER_HOST
        self.port = port or Config.ZMQ_SUBSCRIBER_PORT
        self.topics = topics or []
        self.context = zmq.Context()
        self.socket = self.context.socket(zmq.SUB)
        self.socket.connect(f"tcp://{self.host}:{self.port}")
        for topic in self.topics:
            self.socket.subscribe(topic)
        self._callbacks = {}
        self._running = False
        self._thread = None
    
    def subscribe(self, topic, callback):
        self.socket.subscribe(topic)
        self._callbacks[topic] = callback
    
    def receive(self, timeout=1000):
        try:
            self.socket.setsockopt(zmq.RCVTIMEO, timeout)
            message = self.socket.recv_string()
            parts = message.split(' ', 1)
            if len(parts) == 2:
                topic = parts[0]
                data = json.loads(parts[1])
                return topic, data
            return None, None
        except zmq.error.Again:
            return None, None
    
    def start_listening(self):
        self._running = True
        self._thread = threading.Thread(target=self._listen_loop, daemon=True)
        self._thread.start()
    
    def _listen_loop(self):
        while self._running:
            topic, data = self.receive()
            if topic and data:
                callback = self._callbacks.get(topic)
                if callback:
                    try:
                        callback(data)
                    except Exception as e:
                        print(f"Callback error for topic {topic}: {e}")
    
    def stop_listening(self):
        self._running = False
        if self._thread:
            self._thread.join(timeout=2)
    
    def close(self):
        self.stop_listening()
        self.socket.close()
        self.context.term()


class ZMQDataProcessor:
    def __init__(self, bind_host=None, bind_port=None):
        self.host = bind_host or Config.ZMQ_DATA_PROCESSOR_HOST
        self.port = bind_port or Config.ZMQ_DATA_PROCESSOR_PORT
        self.context = zmq.Context()
        self.socket = self.context.socket(zmq.PULL)
        self.socket.bind(f"tcp://{self.host}:{self.port}")
        self._running = False
        self._thread = None
        self._callback = None
    
    def set_callback(self, callback):
        self._callback = callback
    
    def receive(self, timeout=100):
        try:
            self.socket.setsockopt(zmq.RCVTIMEO, timeout)
            message = self.socket.recv_string()
            return json.loads(message)
        except zmq.error.Again:
            return None
    
    def start(self):
        self._running = True
        self._thread = threading.Thread(target=self._loop, daemon=True)
        self._thread.start()
    
    def _loop(self):
        while self._running:
            data = self.receive()
            if data and self._callback:
                try:
                    self._callback(data)
                except Exception as e:
                    print(f"Data processor callback error: {e}")
    
    def stop(self):
        self._running = False
        if self._thread:
            self._thread.join(timeout=2)
    
    def close(self):
        self.stop()
        self.socket.close()
        self.context.term()


class ZMQDataSender:
    def __init__(self, host=None, port=None):
        self.host = host or Config.ZMQ_DATA_PROCESSOR_HOST
        self.port = port or Config.ZMQ_DATA_PROCESSOR_PORT
        self.context = zmq.Context()
        self.socket = self.context.socket(zmq.PUSH)
        self.socket.connect(f"tcp://{self.host}:{self.port}")
        self._lock = threading.Lock()
    
    def send(self, data):
        message = json.dumps(data, ensure_ascii=False)
        with self._lock:
            self.socket.send_string(message)
    
    def close(self):
        self.socket.close()
        self.context.term()
