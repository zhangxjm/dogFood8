from datetime import datetime, timedelta
from config import Config


class AnomalyDetector:
    def __init__(self):
        self.temp_threshold = Config.ABNORMAL_TEMPERATURE_THRESHOLD
        self.phosphate_threshold = Config.ABNORMAL_PHOSPHATE_THRESHOLD
        self.nitrate_threshold = Config.ABNORMAL_NITRATE_THRESHOLD
        self.chlorophyll_threshold = Config.ABNORMAL_CHLOROPHYLL_THRESHOLD
    
    def detect_water_quality_anomalies(self, data):
        anomalies = []
        reasons = []
        
        temperature = data.get('temperature')
        if temperature is not None:
            if temperature > self.temp_threshold:
                anomalies.append('high_temperature')
                reasons.append(f'水温过高: {temperature:.2f}°C (阈值: {self.temp_threshold}°C)')
            elif temperature < 0:
                anomalies.append('low_temperature')
                reasons.append(f'水温过低: {temperature:.2f}°C')
        
        ph = data.get('ph')
        if ph is not None:
            if ph < 6.0:
                anomalies.append('low_ph')
                reasons.append(f'pH值过低: {ph:.2f}')
            elif ph > 9.0:
                anomalies.append('high_ph')
                reasons.append(f'pH值过高: {ph:.2f}')
        
        dissolved_oxygen = data.get('dissolved_oxygen')
        if dissolved_oxygen is not None:
            if dissolved_oxygen < 4.0:
                anomalies.append('low_dissolved_oxygen')
                reasons.append(f'溶解氧过低: {dissolved_oxygen:.2f} mg/L')
        
        phosphate = data.get('phosphate')
        if phosphate is not None and phosphate > self.phosphate_threshold:
            anomalies.append('high_phosphate')
            reasons.append(f'磷酸盐过高: {phosphate:.4f} mg/L (阈值: {self.phosphate_threshold} mg/L)')
        
        nitrate = data.get('nitrate')
        if nitrate is not None and nitrate > self.nitrate_threshold:
            anomalies.append('high_nitrate')
            reasons.append(f'硝酸盐过高: {nitrate:.4f} mg/L (阈值: {self.nitrate_threshold} mg/L)')
        
        chlorophyll = data.get('chlorophyll')
        if chlorophyll is not None and chlorophyll > self.chlorophyll_threshold:
            anomalies.append('high_chlorophyll')
            reasons.append(f'叶绿素过高: {chlorophyll:.2f} μg/L (阈值: {self.chlorophyll_threshold} μg/L)')
        
        turbidity = data.get('turbidity')
        if turbidity is not None and turbidity > 100:
            anomalies.append('high_turbidity')
            reasons.append(f'浊度过高: {turbidity:.2f} NTU')
        
        is_abnormal = len(anomalies) > 0
        abnormal_reason = '; '.join(reasons) if reasons else None
        
        return {
            'is_abnormal': is_abnormal,
            'anomalies': anomalies,
            'abnormal_reason': abnormal_reason,
            'severity': self._calculate_severity(len(anomalies), data)
        }
    
    def _calculate_severity(self, anomaly_count, data):
        if anomaly_count == 0:
            return 'normal'
        
        critical_flags = 0
        if data.get('temperature', 0) > 35 or data.get('temperature', 20) < 2:
            critical_flags += 1
        if data.get('dissolved_oxygen', 8) < 3:
            critical_flags += 1
        if data.get('chlorophyll', 0) > 50:
            critical_flags += 1
        
        if critical_flags >= 2 or anomaly_count >= 4:
            return 'critical'
        elif critical_flags >= 1 or anomaly_count >= 2:
            return 'warning'
        else:
            return 'info'
    
    def detect_current_anomalies(self, data):
        anomalies = []
        reasons = []
        
        current_speed = data.get('current_speed')
        if current_speed is not None and current_speed > 3.0:
            anomalies.append('extreme_current')
            reasons.append(f'流速过快: {current_speed:.2f} m/s')
        
        wave_height = data.get('wave_height')
        if wave_height is not None:
            if wave_height > 5.0:
                anomalies.append('high_waves')
                reasons.append(f'浪高过大: {wave_height:.2f} m')
            elif wave_height < 0:
                anomalies.append('invalid_wave_height')
                reasons.append(f'浪高数据异常: {wave_height:.2f} m')
        
        wind_speed = data.get('wind_speed')
        if wind_speed is not None:
            if wind_speed > 30:
                anomalies.append('extreme_wind')
                reasons.append(f'风速过大: {wind_speed:.2f} m/s')
            elif wind_speed < 0:
                anomalies.append('invalid_wind_speed')
                reasons.append(f'风速数据异常: {wind_speed:.2f} m/s')
        
        is_abnormal = len(anomalies) > 0
        
        return {
            'is_abnormal': is_abnormal,
            'anomalies': anomalies,
            'abnormal_reason': '; '.join(reasons) if reasons else None,
            'severity': 'warning' if is_abnormal else 'normal'
        }
    
    def detect_device_anomaly(self, device_data, history_data, time_window_minutes=30):
        if not history_data:
            return False, 'no_history'
        
        if not device_data or device_data.get('status') != 'active':
            return True, 'device_inactive'
        
        last_update = device_data.get('last_update')
        if last_update:
            time_since_update = datetime.utcnow() - last_update
            if time_since_update > timedelta(minutes=time_window_minutes * 2):
                return True, 'communication_lost'
        
        return False, 'normal'
