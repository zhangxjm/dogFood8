import math
from datetime import datetime, timedelta
from collections import deque


class DisasterPredictor:
    def __init__(self):
        self.red_tide_history = {}
        self.model_version = '1.0.0'
    
    def predict_red_tide(self, water_quality_data_list, current_data_list=None):
        if not water_quality_data_list:
            return []
        
        predictions = []
        
        grouped_data = self._group_by_location(water_quality_data_list)
        
        for location_key, data_points in grouped_data.items():
            if len(data_points) < 3:
                continue
            
            latest_data = data_points[-1]
            
            chlorophyll = latest_data.get('chlorophyll', 0)
            temperature = latest_data.get('temperature', 20)
            phosphate = latest_data.get('phosphate', 0)
            nitrate = latest_data.get('nitrate', 0)
            dissolved_oxygen = latest_data.get('dissolved_oxygen', 8)
            
            probability = self._calculate_red_tide_probability(
                chlorophyll, temperature, phosphate, nitrate, dissolved_oxygen
            )
            
            trend_factor = self._calculate_trend_factor(data_points)
            probability = min(1.0, probability * trend_factor)
            
            if probability > 0.3:
                severity = self._get_severity(probability)
                
                prediction = {
                    'prediction_type': 'red_tide',
                    'probability': round(probability, 4),
                    'severity': severity,
                    'latitude': latest_data.get('latitude'),
                    'longitude': latest_data.get('longitude'),
                    'radius_km': self._estimate_radius(probability, len(data_points)),
                    'description': self._generate_red_tide_description(probability, latest_data),
                    'confidence': self._calculate_confidence(len(data_points), data_points),
                    'predicted_time': (datetime.utcnow() + timedelta(hours=self._estimate_time(probability))).isoformat(),
                    'model_version': self.model_version
                }
                predictions.append(prediction)
        
        return predictions
    
    def _group_by_location(self, data_list):
        groups = {}
        for data in data_list:
            lat = data.get('latitude', 0)
            lon = data.get('longitude', 0)
            key = f"{round(lat, 3)}_{round(lon, 3)}"
            if key not in groups:
                groups[key] = []
            groups[key].append(data)
        
        for key in groups:
            groups[key].sort(key=lambda x: x.get('timestamp', ''))
        
        return groups
    
    def _calculate_red_tide_probability(self, chlorophyll, temperature, phosphate, nitrate, do):
        prob = 0.0
        
        chl_factor = min(chlorophyll / 20.0, 1.0)
        prob += chl_factor * 0.35
        
        if 20 <= temperature <= 30:
            temp_factor = 1.0 - abs(temperature - 25) / 10.0
        else:
            temp_factor = 0.2
        prob += temp_factor * 0.25
        
        phos_factor = min(phosphate / 0.1, 1.0)
        prob += phos_factor * 0.15
        
        nit_factor = min(nitrate / 1.0, 1.0)
        prob += nit_factor * 0.15
        
        do_factor = max(0, 1.0 - do / 10.0)
        prob += do_factor * 0.10
        
        return min(1.0, max(0.0, prob))
    
    def _calculate_trend_factor(self, data_points):
        if len(data_points) < 2:
            return 1.0
        
        recent = data_points[-3:] if len(data_points) >= 3 else data_points
        
        chl_values = [d.get('chlorophyll', 0) for d in recent]
        if len(chl_values) >= 2:
            if chl_values[-1] > chl_values[0] and chl_values[0] > 0:
                trend = (chl_values[-1] - chl_values[0]) / chl_values[0]
                return 1.0 + min(trend, 0.5)
        
        return 1.0
    
    def _get_severity(self, probability):
        if probability >= 0.8:
            return 'critical'
        elif probability >= 0.6:
            return 'high'
        elif probability >= 0.4:
            return 'medium'
        else:
            return 'low'
    
    def _estimate_radius(self, probability, data_count):
        base_radius = 2.0
        return base_radius * (0.5 + probability * 1.5)
    
    def _estimate_time(self, probability):
        if probability >= 0.8:
            return 2
        elif probability >= 0.6:
            return 6
        elif probability >= 0.4:
            return 12
        else:
            return 24
    
    def _generate_red_tide_description(self, probability, data):
        desc_parts = []
        
        chl = data.get('chlorophyll', 0)
        temp = data.get('temperature', 0)
        
        if probability >= 0.8:
            desc_parts.append("极高风险")
            desc_parts.append(f"叶绿素浓度({chl:.2f}μg/L)已超过赤潮阈值")
        elif probability >= 0.6:
            desc_parts.append("高风险")
            desc_parts.append(f"叶绿素浓度({chl:.2f}μg/L)持续上升")
        elif probability >= 0.4:
            desc_parts.append("中等风险")
            desc_parts.append("水质条件有利于赤潮生物繁殖")
        else:
            desc_parts.append("低风险")
            desc_parts.append("当前水质较为稳定")
        
        if 20 <= temp <= 30:
            desc_parts.append(f"水温({temp:.1f}°C)适宜赤潮生物生长")
        
        return "，".join(desc_parts)
    
    def _calculate_confidence(self, data_count, data_points):
        base_confidence = 0.5
        
        data_factor = min(data_count / 10.0, 1.0) * 0.3
        base_confidence += data_factor
        
        completeness = self._calculate_data_completeness(data_points)
        base_confidence += completeness * 0.2
        
        return min(1.0, max(0.0, base_confidence))
    
    def _calculate_data_completeness(self, data_points):
        if not data_points:
            return 0.0
        
        latest = data_points[-1]
        fields = ['temperature', 'chlorophyll', 'phosphate', 'nitrate', 'dissolved_oxygen']
        present = sum(1 for f in fields if latest.get(f) is not None)
        
        return present / len(fields)
    
    def predict_water_quality_trend(self, data_points, hours_ahead=24):
        if len(data_points) < 3:
            return None
        
        sorted_data = sorted(data_points, key=lambda x: x.get('timestamp', ''))
        
        trends = {}
        fields = ['temperature', 'salinity', 'ph', 'dissolved_oxygen', 'chlorophyll', 'phosphate', 'nitrate']
        
        for field in fields:
            values = [d.get(field) for d in sorted_data if d.get(field) is not None]
            if len(values) >= 2:
                rate = (values[-1] - values[0]) / max(1, len(values) - 1)
                predicted_value = values[-1] + rate * hours_ahead
                trends[field] = {
                    'current_value': values[-1],
                    'predicted_value': round(predicted_value, 4),
                    'trend_rate': round(rate, 6),
                    'trend': 'rising' if rate > 0 else ('falling' if rate < 0 else 'stable')
                }
        
        return {
            'prediction_hours': hours_ahead,
            'trends': trends,
            'data_points_used': len(sorted_data)
        }
    
    def predict_current_pattern(self, current_data_points, hours_ahead=6):
        if len(current_data_points) < 3:
            return None
        
        sorted_data = sorted(current_data_points, key=lambda x: x.get('timestamp', ''))
        
        speeds = [d.get('current_speed', 0) for d in sorted_data]
        directions = [d.get('current_direction', 0) for d in sorted_data]
        
        avg_speed = sum(speeds) / len(speeds)
        avg_direction = sum(directions) / len(directions)
        
        if len(speeds) >= 2:
            speed_trend = (speeds[-1] - speeds[0]) / (len(speeds) - 1)
        else:
            speed_trend = 0
        
        predicted_speed = avg_speed + speed_trend * hours_ahead
        predicted_speed = max(0, predicted_speed)
        
        return {
            'prediction_hours': hours_ahead,
            'avg_speed': round(avg_speed, 4),
            'avg_direction': round(avg_direction, 2),
            'predicted_speed': round(predicted_speed, 4),
            'speed_trend': round(speed_trend, 6),
            'data_points_used': len(sorted_data)
        }
