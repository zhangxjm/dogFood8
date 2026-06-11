import os
import sys
from datetime import datetime, timedelta
import random

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import Config
from app.models import (
    db, SensorDevice, WaterQualityData, CurrentData,
    TrajectoryData, SystemStatus
)
from app import create_app


def init_devices():
    devices = [
        {
            'device_id': 'ROV-001',
            'device_type': 'rov',
            'name': '水下机器人1号',
            'latitude': 30.0,
            'longitude': 122.0,
            'depth': 50.0
        },
        {
            'device_id': 'ROV-002',
            'device_type': 'rov',
            'name': '水下机器人2号',
            'latitude': 30.1,
            'longitude': 122.1,
            'depth': 30.0
        },
        {
            'device_id': 'BUOY-001',
            'device_type': 'buoy',
            'name': '浮标A1',
            'latitude': 30.05,
            'longitude': 122.05,
            'depth': 0.0
        },
        {
            'device_id': 'BUOY-002',
            'device_type': 'buoy',
            'name': '浮标B2',
            'latitude': 30.15,
            'longitude': 122.15,
            'depth': 0.0
        },
        {
            'device_id': 'BUOY-003',
            'device_type': 'buoy',
            'name': '浮标C3',
            'latitude': 29.95,
            'longitude': 121.95,
            'depth': 0.0
        },
        {
            'device_id': 'BUOY-004',
            'device_type': 'buoy',
            'name': '浮标D4',
            'latitude': 30.20,
            'longitude': 122.00,
            'depth': 0.0
        },
        {
            'device_id': 'SHORE-001',
            'device_type': 'shore',
            'name': '岸基监测站A',
            'latitude': 30.30,
            'longitude': 122.20,
            'depth': 0.0
        },
        {
            'device_id': 'SHORE-002',
            'device_type': 'shore',
            'name': '岸基监测站B',
            'latitude': 29.80,
            'longitude': 121.80,
            'depth': 0.0
        }
    ]
    
    count = 0
    for dev_data in devices:
        existing = SensorDevice.query.filter_by(device_id=dev_data['device_id']).first()
        if not existing:
            device = SensorDevice(**dev_data)
            db.session.add(device)
            count += 1
    
    print(f"Initialized {count} new devices")
    return count


def generate_historical_data(hours=24):
    print(f"Generating {hours} hours of historical data...")
    
    devices = SensorDevice.query.all()
    if not devices:
        print("No devices found, initializing devices first...")
        init_devices()
        devices = SensorDevice.query.all()
    
    end_time = datetime.utcnow()
    start_time = end_time - timedelta(hours=hours)
    
    interval = timedelta(minutes=5)
    total_points = int(hours * 12)
    
    water_quality_count = 0
    current_count = 0
    trajectory_count = 0
    
    for device in devices:
        did = device.device_id
        dtype = device.device_type
        
        base_temp = random.uniform(18, 26)
        base_salinity = random.uniform(28, 35)
        base_ph = random.uniform(7.5, 8.2)
        base_do = random.uniform(6, 10)
        base_chlorophyll = random.uniform(1, 10)
        base_phosphate = random.uniform(0.005, 0.03)
        base_nitrate = random.uniform(0.05, 0.3)
        
        for i in range(total_points):
            timestamp = start_time + interval * i
            
            temp_variation = 2 * (hash(f"{did}_temp_{i}") % 100 - 50) / 50
            temperature = base_temp + temp_variation
            
            chl_variation = base_chlorophyll * 0.3 * (hash(f"{did}_chl_{i}") % 100 - 50) / 50
            chlorophyll = max(0, base_chlorophyll + chl_variation)
            
            ph_variation = 0.2 * (hash(f"{did}_ph_{i}") % 100 - 50) / 50
            ph_val = base_ph + ph_variation
            
            do_variation = 1.5 * (hash(f"{did}_do_{i}") % 100 - 50) / 50
            dissolved_oxygen = base_do + do_variation
            
            lat_variation = 0.01 * (hash(f"{did}_lat_{i}") % 100 - 50) / 50
            lon_variation = 0.01 * (hash(f"{did}_lon_{i}") % 100 - 50) / 50
            
            depth = device.depth
            if dtype == 'rov':
                depth = max(0, device.depth + (hash(f"{did}_depth_{i}") % 100 - 50) / 5)
            
            wq = WaterQualityData(
                device_id=did,
                timestamp=timestamp,
                temperature=round(temperature, 2),
                salinity=round(base_salinity + 0.5 * (hash(f"{did}_sal_{i}") % 100 - 50) / 50, 2),
                ph=round(ph_val, 2),
                dissolved_oxygen=round(dissolved_oxygen, 2),
                turbidity=round(max(0, 15 + 5 * (hash(f"{did}_turb_{i}") % 100 - 50) / 50), 2),
                conductivity=round(45 + 2 * (hash(f"{did}_cond_{i}") % 100 - 50) / 50, 2),
                phosphate=round(base_phosphate * (0.8 + 0.4 * (hash(f"{did}_phos_{i}") % 100) / 100), 5),
                nitrate=round(base_nitrate * (0.8 + 0.4 * (hash(f"{did}_nit_{i}") % 100) / 100), 4),
                chlorophyll=round(chlorophyll, 2),
                depth=round(depth, 2),
                latitude=round(device.latitude + lat_variation, 6),
                longitude=round(device.longitude + lon_variation, 6),
                is_abnormal=False,
                processed=True
            )
            db.session.add(wq)
            water_quality_count += 1
            
            if dtype in ['buoy', 'shore']:
                cd = CurrentData(
                    device_id=did,
                    timestamp=timestamp,
                    current_speed=round(max(0, 0.5 + 0.3 * (hash(f"{did}_cspd_{i}") % 100 - 50) / 50), 3),
                    current_direction=round((hash(f"{did}_cdir_{i}") % 360), 2),
                    wave_height=round(max(0.1, 1.0 + 0.5 * (hash(f"{did}_wh_{i}") % 100 - 50) / 50), 2),
                    wave_period=round(6 + 2 * (hash(f"{did}_wp_{i}") % 100 - 50) / 50, 1),
                    wind_speed=round(max(0, 8 + 3 * (hash(f"{did}_ws_{i}") % 100 - 50) / 50), 2),
                    wind_direction=round((hash(f"{did}_wdir_{i}") % 360), 2),
                    depth=0.0,
                    latitude=round(device.latitude + lat_variation, 6),
                    longitude=round(device.longitude + lon_variation, 6),
                    processed=True
                )
                db.session.add(cd)
                current_count += 1
            
            if dtype == 'rov':
                speed = abs((hash(f"{did}_spd_{i}") % 100) / 100 * 2)
                heading = hash(f"{did}_head_{i}") % 360
                
                traj = TrajectoryData(
                    device_id=did,
                    timestamp=timestamp,
                    latitude=round(device.latitude + lat_variation, 6),
                    longitude=round(device.longitude + lon_variation, 6),
                    depth=round(depth, 2),
                    altitude=0.0,
                    speed=round(speed, 3),
                    heading=round(heading, 2)
                )
                db.session.add(traj)
                trajectory_count += 1
    
    db.session.commit()
    print(f"Generated {water_quality_count} water quality records")
    print(f"Generated {current_count} current records")
    print(f"Generated {trajectory_count} trajectory records")


def init_system_status():
    components = [
        ('data_simulator', 'inactive'),
        ('data_processor', 'inactive'),
        ('web_server', 'unknown'),
        ('zmq_publisher', 'unknown'),
        ('zmq_subscriber', 'unknown')
    ]
    
    count = 0
    for component, status in components:
        existing = SystemStatus.query.filter_by(component=component).first()
        if not existing:
            ss = SystemStatus(component=component, status=status)
            db.session.add(ss)
            count += 1
    
    print(f"Initialized {count} system status records")


def main():
    app = create_app()
    
    with app.app_context():
        db.create_all()
        
        print("=" * 50)
        print("Initializing Ocean Monitoring System Database")
        print("=" * 50)
        
        init_devices()
        init_system_status()
        
        existing_data = WaterQualityData.query.count()
        if existing_data < 100:
            generate_historical_data(hours=24)
        else:
            print(f"Database already has {existing_data} records, skipping historical data generation")
        
        print("=" * 50)
        print("Initialization complete!")
        print("=" * 50)


if __name__ == '__main__':
    main()
