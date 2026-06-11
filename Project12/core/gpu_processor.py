import numpy as np
import time
from config import Config

try:
    import cv2
    HAS_OPENCV = True
except ImportError:
    HAS_OPENCV = False

try:
    import cupy as cp
    HAS_CUPY = True
except ImportError:
    HAS_CUPY = False


class GPUDataProcessor:
    def __init__(self):
        self.use_cuda = Config.USE_CUDA and HAS_CUPY
        self.use_opencv = HAS_OPENCV
        self.processed_count = 0
        self.total_processing_time = 0.0
        
        if self.use_cuda:
            try:
                cp.cuda.Device(0).use()
                self.gpu_available = True
            except Exception as e:
                print(f"CUDA not available: {e}, falling back to CPU")
                self.gpu_available = False
                self.use_cuda = False
        else:
            self.gpu_available = False
    
    def process_water_quality_data(self, data_list):
        start_time = time.time()
        
        if not data_list:
            return []
        
        if self.use_cuda and self.gpu_available:
            result = self._process_gpu_water_quality(data_list)
        else:
            result = self._process_cpu_water_quality(data_list)
        
        elapsed = time.time() - start_time
        self.processed_count += len(data_list)
        self.total_processing_time += elapsed
        
        return result
    
    def _process_cpu_water_quality(self, data_list):
        results = []
        for data in data_list:
            processed = dict(data)
            
            processed['normalized_temperature'] = self._normalize(
                data.get('temperature', 0), 0, 40
            )
            processed['normalized_salinity'] = self._normalize(
                data.get('salinity', 0), 0, 40
            )
            processed['normalized_ph'] = self._normalize(
                data.get('ph', 7), 0, 14
            )
            processed['normalized_dissolved_oxygen'] = self._normalize(
                data.get('dissolved_oxygen', 0), 0, 15
            )
            
            quality_score = self._calculate_quality_score(data)
            processed['quality_score'] = quality_score
            processed['quality_level'] = self._get_quality_level(quality_score)
            
            processed['processed'] = True
            results.append(processed)
        
        return results
    
    def _process_gpu_water_quality(self, data_list):
        temperatures = cp.array([d.get('temperature', 0) for d in data_list])
        salinity_values = cp.array([d.get('salinity', 0) for d in data_list])
        ph_values = cp.array([d.get('ph', 7) for d in data_list])
        do_values = cp.array([d.get('dissolved_oxygen', 0) for d in data_list])
        phosphate_values = cp.array([d.get('phosphate', 0) for d in data_list])
        nitrate_values = cp.array([d.get('nitrate', 0) for d in data_list])
        chlorophyll_values = cp.array([d.get('chlorophyll', 0) for d in data_list])
        
        norm_temp = self._normalize_gpu(temperatures, 0, 40)
        norm_sal = self._normalize_gpu(salinity_values, 0, 40)
        norm_ph = self._normalize_gpu(ph_values, 0, 14)
        norm_do = self._normalize_gpu(do_values, 0, 15)
        
        quality_scores = (
            norm_temp * 0.15 +
            norm_sal * 0.15 +
            norm_ph * 0.2 +
            norm_do * 0.25 +
            (1 - self._normalize_gpu(phosphate_values, 0, 0.1)) * 0.1 +
            (1 - self._normalize_gpu(nitrate_values, 0, 1.0)) * 0.1 +
            (1 - self._normalize_gpu(chlorophyll_values, 0, 50)) * 0.05
        ) * 100
        
        results = []
        for i, data in enumerate(data_list):
            processed = dict(data)
            processed['normalized_temperature'] = float(norm_temp[i])
            processed['normalized_salinity'] = float(norm_sal[i])
            processed['normalized_ph'] = float(norm_ph[i])
            processed['normalized_dissolved_oxygen'] = float(norm_do[i])
            processed['quality_score'] = float(quality_scores[i])
            processed['quality_level'] = self._get_quality_level(float(quality_scores[i]))
            processed['processed'] = True
            results.append(processed)
        
        return results
    
    def _normalize(self, value, min_val, max_val):
        if max_val == min_val:
            return 0.5
        return (value - min_val) / (max_val - min_val)
    
    def _normalize_gpu(self, array, min_val, max_val):
        if max_val == min_val:
            return cp.full_like(array, 0.5)
        return (array - min_val) / (max_val - min_val)
    
    def _calculate_quality_score(self, data):
        temp = data.get('temperature', 20)
        ph = data.get('ph', 7)
        do = data.get('dissolved_oxygen', 8)
        phosphate = data.get('phosphate', 0)
        nitrate = data.get('nitrate', 0)
        chlorophyll = data.get('chlorophyll', 0)
        
        score = 100
        
        if temp < 5 or temp > 30:
            score -= 20
        elif temp < 10 or temp > 28:
            score -= 10
        
        if ph < 6.5 or ph > 8.5:
            score -= 20
        elif ph < 7 or ph > 8:
            score -= 10
        
        if do < 5:
            score -= 30
        elif do < 6:
            score -= 15
        elif do < 7:
            score -= 5
        
        score -= min(phosphate * 200, 20)
        score -= min(nitrate * 20, 15)
        score -= min(chlorophyll * 0.5, 15)
        
        return max(0, min(100, score))
    
    def _get_quality_level(self, score):
        if score >= 80:
            return 'excellent'
        elif score >= 60:
            return 'good'
        elif score >= 40:
            return 'moderate'
        elif score >= 20:
            return 'poor'
        else:
            return 'critical'
    
    def process_current_data(self, data_list):
        start_time = time.time()
        
        if not data_list:
            return []
        
        if self.use_cuda and self.gpu_available:
            result = self._process_gpu_current(data_list)
        else:
            result = self._process_cpu_current(data_list)
        
        elapsed = time.time() - start_time
        self.processed_count += len(data_list)
        self.total_processing_time += elapsed
        
        return result
    
    def _process_cpu_current(self, data_list):
        results = []
        for data in data_list:
            processed = dict(data)
            
            speed = data.get('current_speed', 0)
            direction = data.get('current_direction', 0)
            
            processed['u_component'] = speed * np.cos(np.radians(direction))
            processed['v_component'] = speed * np.sin(np.radians(direction))
            
            processed['speed_level'] = self._get_current_speed_level(speed)
            processed['processed'] = True
            
            results.append(processed)
        
        return results
    
    def _process_gpu_current(self, data_list):
        speeds = cp.array([d.get('current_speed', 0) for d in data_list])
        directions = cp.array([d.get('current_direction', 0) for d in data_list])
        
        u_components = speeds * cp.cos(cp.radians(directions))
        v_components = speeds * cp.sin(cp.radians(directions))
        
        results = []
        for i, data in enumerate(data_list):
            processed = dict(data)
            processed['u_component'] = float(u_components[i])
            processed['v_component'] = float(v_components[i])
            processed['speed_level'] = self._get_current_speed_level(float(speeds[i]))
            processed['processed'] = True
            results.append(processed)
        
        return results
    
    def _get_current_speed_level(self, speed):
        if speed < 0.2:
            return 'calm'
        elif speed < 0.5:
            return 'slow'
        elif speed < 1.0:
            return 'moderate'
        elif speed < 2.0:
            return 'fast'
        else:
            return 'rapid'
    
    def generate_heatmap(self, data_points, resolution=64):
        if self.use_cuda and self.gpu_available:
            return self._generate_heatmap_gpu(data_points, resolution)
        else:
            return self._generate_heatmap_cpu(data_points, resolution)
    
    def _generate_heatmap_cpu(self, data_points, resolution):
        heatmap = np.zeros((resolution, resolution), dtype=np.float32)
        
        if not data_points:
            return heatmap.tolist()
        
        lons = [p.get('longitude', 0) for p in data_points]
        lats = [p.get('latitude', 0) for p in data_points]
        values = [p.get('value', 0) for p in data_points]
        
        min_lon, max_lon = min(lons), max(lons)
        min_lat, max_lat = min(lats), max(lats)
        
        if max_lon == min_lon:
            max_lon = min_lon + 0.01
        if max_lat == min_lat:
            max_lat = min_lat + 0.01
        
        for point in data_points:
            x = int((point.get('longitude', 0) - min_lon) / (max_lon - min_lon) * (resolution - 1))
            y = int((point.get('latitude', 0) - min_lat) / (max_lat - min_lat) * (resolution - 1))
            x = max(0, min(resolution - 1, x))
            y = max(0, min(resolution - 1, y))
            heatmap[y, x] += point.get('value', 0)
        
        if self.use_opencv:
            heatmap = cv2.GaussianBlur(heatmap, (5, 5), 0)
        
        if heatmap.max() > 0:
            heatmap = heatmap / heatmap.max()
        
        return heatmap.tolist()
    
    def _generate_heatmap_gpu(self, data_points, resolution):
        if not data_points:
            return np.zeros((resolution, resolution), dtype=np.float32).tolist()
        
        lons = cp.array([p.get('longitude', 0) for p in data_points])
        lats = cp.array([p.get('latitude', 0) for p in data_points])
        values = cp.array([p.get('value', 0) for p in data_points])
        
        min_lon, max_lon = lons.min(), lons.max()
        min_lat, max_lat = lats.min(), lats.max()
        
        if max_lon == min_lon:
            max_lon = min_lon + 0.01
        if max_lat == min_lat:
            max_lat = min_lat + 0.01
        
        heatmap = cp.zeros((resolution, resolution), dtype=cp.float32)
        
        x_indices = ((lons - min_lon) / (max_lon - min_lon) * (resolution - 1)).astype(cp.int32)
        y_indices = ((lats - min_lat) / (max_lat - min_lat) * (resolution - 1)).astype(cp.int32)
        
        x_indices = cp.clip(x_indices, 0, resolution - 1)
        y_indices = cp.clip(y_indices, 0, resolution - 1)
        
        for i in range(len(data_points)):
            heatmap[y_indices[i], x_indices[i]] += values[i]
        
        heatmap_np = heatmap.get()
        
        if self.use_opencv:
            heatmap_np = cv2.GaussianBlur(heatmap_np, (5, 5), 0)
        
        if heatmap_np.max() > 0:
            heatmap_np = heatmap_np / heatmap_np.max()
        
        return heatmap_np.tolist()
    
    def get_stats(self):
        avg_time = self.total_processing_time / self.processed_count if self.processed_count > 0 else 0
        return {
            'processed_count': self.processed_count,
            'total_processing_time': self.total_processing_time,
            'average_processing_time': avg_time,
            'use_cuda': self.use_cuda,
            'gpu_available': self.gpu_available,
            'use_opencv': self.use_opencv
        }
    
    def reset_stats(self):
        self.processed_count = 0
        self.total_processing_time = 0.0
