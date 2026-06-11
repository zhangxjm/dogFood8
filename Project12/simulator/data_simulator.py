import random
import time
import threading
from datetime import datetime, timedelta
from config import Config
from core.zmq_handler import ZMQPublisher, ZMQDataSender


class DataSimulator:
    def __init__(self):
        self.devices = self._generate_devices()
        self.running = False
        self.publisher = None
        self.data_sender = None
        self._thread = None
        self._lock = threading.Lock()
        
        self.baselines = self._generate_baselines()
        self.timestep = 0
    
    def _generate_devices(self):
        devices = []
        
        devices.append({
            'device_id': 'ROV-001',
            'device_type': 'rov',
            'name': '水下机器人1号',
            'base_latitude': 30.0,
            'base_longitude': 122.0,
            'base_depth': 50.0,
            'move_speed': 0.001
        })
        
        devices.append({
            'device_id': 'ROV-002',
            'device_type': 'rov',
            'name': '水下机器人2号',
            'base_latitude': 30.1,
            'base_longitude': 122.1,
            'base_depth': 30.0,
            'move_speed': 0.0015
        })
        
        buoy_positions = [
            (30.05, 122.05, 'BUOY-001', '浮标A1'),
            (30.15, 122.15, 'BUOY-002', '浮标B2'),
            (29.95, 121.95, 'BUOY-003', '浮标C3'),
            (30.20, 122.00, 'BUOY-004', '浮标D4'),
        ]
        
        for lat, lon, device_id, name in buoy_positions:
            devices.append({
                'device_id': device_id,
                'device_type': 'buoy',
                'name': name,
                'base_latitude': lat,
                'base_longitude': lon,
                'base_depth': 0.0,
                'move_speed': 0.0
            })
        
        shore_positions = [
            (30.30, 122.20, 'SHORE-001', '岸基监测站A'),
            (29.80, 121.80, 'SHORE-002', '岸基监测站B'),
        ]
        
        for lat, lon, device_id, name in shore_positions:
            devices.append({
                'device_id': device_id,
                'device_type': 'shore',
                'name': name,
                'base_latitude': lat,
                'base_longitude': lon,
                'base_depth': 0.0,
                'move_speed': 0.0
            })
        
        return devices
    
    def _generate_baselines(self):
        baselines = {}
        for device in self.devices:
            did = device['device_id']
            baselines[did] = {
                'temperature': random.uniform(18, 26),
                'salinity': random.uniform(28, 35),
                'ph': random.uniform(7.5, 8.2),
                'dissolved_oxygen': random.uniform(6, 10),
                'turbidity': random.uniform(5, 30),
                'conductivity': random.uniform(40, 55),
                'phosphate': random.uniform(0.005, 0.03),
                'nitrate': random.uniform(0.05, 0.3),
                'chlorophyll': random.uniform(1, 10),
                'current_speed': random.uniform(0.2, 1.0),
                'current_direction': random.uniform(0, 360),
                'wave_height': random.uniform(0.3, 2.0),
                'wave_period': random.uniform(4, 10),
                'wind_speed': random.uniform(2, 15),
                'wind_direction': random.uniform(0, 360)
            }
        return baselines
    
    def start(self):
        self.running = True
        self.publisher = ZMQPublisher()
        self.data_sender = ZMQDataSender()
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()
    
    def stop(self):
        self.running = False
        if self._thread:
            self._thread.join(timeout=3)
        if self.publisher:
            self.publisher.close()
        if self.data_sender:
            self.data_sender.close()
    
    def _run(self):
        while self.running:
            try:
                self._generate_and_send_data()
                self.timestep += 1
            except Exception as e:
                print(f"Simulator error: {e}")
            
            time.sleep(Config.SIMULATOR_INTERVAL)
    
    def _generate_and_send_data(self):
        for device in self.devices:
            did = device['device_id']
            dtype = device['device_type']
            
            lat, lon, depth = self._calculate_position(device)
            
            water_quality = self._generate_water_quality(did, lat, lon, depth)
            self._publish_data('water_quality', water_quality)
            self._send_to_processor('water_quality', water_quality)
            
            if dtype in ['buoy', 'shore']:
                current_data = self._generate_current_data(did, lat, lon)
                self._publish_data('current', current_data)
                self._send_to_processor('current', current_data)
            
            trajectory = self._generate_trajectory(did, device, lat, lon, depth)
            self._publish_data('trajectory', trajectory)
            self._send_to_processor('trajectory', trajectory)
    
    def _calculate_position(self, device):
        did = device['device_id']
        base_lat = device['base_latitude']
        base_lon = device['base_longitude']
        base_depth = device['base_depth']
        speed = device['move_speed']
        
        if speed > 0:
            time_factor = self.timestep * 0.1
            lat = base_lat + speed * 10 * (0.5 + 0.5 * abs(hash(f"{did}_lat_{time_factor // 100}") % 100 - 50) / 50)
            lon = base_lon + speed * 10 * (0.5 + 0.5 * abs(hash(f"{did}_lon_{time_factor // 100}") % 100 - 50) / 50)
            
            lat += speed * (hash(f"{did}_lat_{time_factor}") % 100 - 50) / 500
            lon += speed * (hash(f"{did}_lon_{time_factor}") % 100 - 50) / 500
            
            depth = base_depth + (hash(f"{did}_depth_{time_factor // 50}") % 100 - 50) / 10
            depth = max(0, depth)
        else:
            lat = base_lat + (hash(f"{did}_lat_{self.timestep // 100}") % 100 - 50) / 10000
            lon = base_lon + (hash(f"{did}_lon_{self.timestep // 100}") % 100 - 50) / 10000
            depth = base_depth
        
        return lat, lon, depth
    
    def _generate_water_quality(self, device_id, lat, lon, depth):
        baseline = self.baselines[device_id]
        time_factor = self.timestep * 0.05
        
        temp_variation = 2 * (hash(f"{device_id}_temp_{time_factor // 5}") % 100 - 50) / 50
        temperature = baseline['temperature'] + temp_variation
        
        abnormal = False
        if self.timestep % 50 == 0 and hash(device_id) % 3 == 0:
            temperature += 8
            abnormal = True
        
        chl_variation = baseline['chlorophyll'] * 0.3 * (hash(f"{device_id}_chl_{time_factor // 3}") % 100 - 50) / 50
        chlorophyll = baseline['chlorophyll'] + chl_variation
        
        if self.timestep % 80 == 0 and hash(device_id) % 4 == 0:
            chlorophyll += 15
            abnormal = True
        
        ph_variation = 0.2 * (hash(f"{device_id}_ph_{time_factor // 10}") % 100 - 50) / 50
        ph_val = baseline['ph'] + ph_variation
        
        do_variation = 1.5 * (hash(f"{device_id}_do_{time_factor // 7}") % 100 - 50) / 50
        dissolved_oxygen = baseline['dissolved_oxygen'] + do_variation
        
        phosphate = baseline['phosphate'] * (0.8 + 0.4 * (hash(f"{device_id}_phos_{time_factor // 4}") % 100) / 100)
        nitrate = baseline['nitrate'] * (0.8 + 0.4 * (hash(f"{device_id}_nit_{time_factor // 4}") % 100) / 100)
        
        return {
            'device_id': device_id,
            'timestamp': datetime.utcnow().isoformat(),
            'temperature': round(temperature, 2),
            'salinity': round(baseline['salinity'] + 0.5 * (hash(f"{device_id}_sal_{time_factor // 8}") % 100 - 50) / 50, 2),
            'ph': round(ph_val, 2),
            'dissolved_oxygen': round(dissolved_oxygen, 2),
            'turbidity': round(max(0, baseline['turbidity'] + 5 * (hash(f"{device_id}_turb_{time_factor // 6}") % 100 - 50) / 50), 2),
            'conductivity': round(baseline['conductivity'] + 2 * (hash(f"{device_id}_cond_{time_factor // 10}") % 100 - 50) / 50, 2),
            'phosphate': round(phosphate, 5),
            'nitrate': round(nitrate, 4),
            'chlorophyll': round(max(0, chlorophyll), 2),
            'depth': round(depth, 2),
            'latitude': round(lat, 6),
            'longitude': round(lon, 6)
        }
    
    def _generate_current_data(self, device_id, lat, lon):
        baseline = self.baselines[device_id]
        time_factor = self.timestep * 0.05
        
        speed_var = 0.3 * (hash(f"{device_id}_cspd_{time_factor // 5}") % 100 - 50) / 50
        current_speed = baseline['current_speed'] + speed_var
        
        dir_var = 30 * (hash(f"{device_id}_cdir_{time_factor // 10}") % 100 - 50) / 50
        current_direction = (baseline['current_direction'] + dir_var) % 360
        
        return {
            'device_id': device_id,
            'timestamp': datetime.utcnow().isoformat(),
            'current_speed': round(max(0, current_speed), 3),
            'current_direction': round(current_direction, 2),
            'wave_height': round(max(0.1, baseline['wave_height'] + 0.5 * (hash(f"{device_id}_wh_{time_factor // 8}") % 100 - 50) / 50), 2),
            'wave_period': round(baseline['wave_period'] + 2 * (hash(f"{device_id}_wp_{time_factor // 15}") % 100 - 50) / 50, 1),
            'wind_speed': round(max(0, baseline['wind_speed'] + 3 * (hash(f"{device_id}_ws_{time_factor // 6}") % 100 - 50) / 50), 2),
            'wind_direction': round((baseline['wind_direction'] + 20 * (hash(f"{device_id}_wdir_{time_factor // 12}") % 100 - 50) / 50) % 360, 2),
            'latitude': round(lat, 6),
            'longitude': round(lon, 6)
        }
    
    def _generate_trajectory(self, device_id, device, lat, lon, depth):
        time_factor = self.timestep * 0.05
        speed = device.get('move_speed', 0) * 100
        
        if speed > 0:
            heading = (hash(f"{device_id}_head_{time_factor // 5}") % 360)
            actual_speed = speed * (0.5 + 0.5 * (hash(f"{device_id}_spd_{time_factor // 3}") % 100) / 100)
        else:
            heading = 0.0
            actual_speed = 0.0
        
        return {
            'device_id': device_id,
            'timestamp': datetime.utcnow().isoformat(),
            'latitude': round(lat, 6),
            'longitude': round(lon, 6),
            'depth': round(depth, 2),
            'altitude': 0.0,
            'speed': round(actual_speed, 3),
            'heading': round(heading, 2)
        }
    
    def _publish_data(self, topic, data):
        if self.publisher:
            self.publisher.publish(topic, data)
    
    def _send_to_processor(self, data_type, data):
        if self.data_sender:
            message = {
                'type': data_type,
                'data': data
            }
            self.data_sender.send(message)
    
    def get_device_list(self):
        return [
            {
                'device_id': d['device_id'],
                'device_type': d['device_type'],
                'name': d['name'],
                'latitude': d['base_latitude'],
                'longitude': d['base_longitude'],
                'depth': d['base_depth'],
                'status': 'active'
            }
            for d in self.devices
        ]
