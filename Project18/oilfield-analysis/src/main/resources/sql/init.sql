-- Oilfield Management System Database Initialization Script
-- SQLite Database

-- Oil Well Table
CREATE TABLE IF NOT EXISTS oil_well (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    well_no VARCHAR(50) NOT NULL UNIQUE,
    well_name VARCHAR(100) NOT NULL,
    location VARCHAR(200),
    max_pressure REAL DEFAULT 35.0,
    min_pressure REAL DEFAULT 5.0,
    max_flow REAL DEFAULT 200.0,
    min_flow REAL DEFAULT 10.0,
    max_temperature REAL DEFAULT 80.0,
    min_temperature REAL DEFAULT 20.0,
    status INTEGER DEFAULT 1,
    description TEXT,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Production Data Table
CREATE TABLE IF NOT EXISTS production_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    well_id INTEGER NOT NULL,
    well_no VARCHAR(50) NOT NULL,
    pressure REAL,
    flow REAL,
    temperature REAL,
    daily_production REAL,
    data_status INTEGER DEFAULT 0,
    alarm_info TEXT,
    collect_time DATETIME,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Device Table
CREATE TABLE IF NOT EXISTS device (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    well_id INTEGER,
    device_no VARCHAR(50) NOT NULL UNIQUE,
    device_name VARCHAR(100) NOT NULL,
    device_type VARCHAR(50),
    status INTEGER DEFAULT 1,
    location VARCHAR(200),
    last_maintain_time DATETIME,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Valve Control Table
CREATE TABLE IF NOT EXISTS valve_control (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    well_id INTEGER,
    device_id INTEGER,
    device_no VARCHAR(50),
    action INTEGER,
    before_status INTEGER,
    after_status INTEGER,
    operator VARCHAR(50),
    reason TEXT,
    operate_time DATETIME,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Production Report Table
CREATE TABLE IF NOT EXISTS production_report (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_no VARCHAR(50) NOT NULL UNIQUE,
    report_type VARCHAR(20),
    report_date DATE,
    well_id INTEGER,
    well_no VARCHAR(50),
    total_production REAL DEFAULT 0,
    avg_pressure REAL DEFAULT 0,
    avg_flow REAL DEFAULT 0,
    avg_temperature REAL DEFAULT 0,
    energy_consumption REAL DEFAULT 0,
    running_hours INTEGER DEFAULT 0,
    alarm_count INTEGER DEFAULT 0,
    remark TEXT,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Alarm Record Table
CREATE TABLE IF NOT EXISTS alarm_record (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    well_id INTEGER,
    well_no VARCHAR(50),
    alarm_type VARCHAR(50),
    alarm_level VARCHAR(20),
    alarm_content TEXT,
    alarm_value REAL,
    threshold REAL,
    status INTEGER DEFAULT 0,
    handle_result TEXT,
    alarm_time DATETIME,
    handle_time DATETIME,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Energy Data Table
CREATE TABLE IF NOT EXISTS energy_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    well_id INTEGER,
    well_no VARCHAR(50),
    power_consumption REAL DEFAULT 0,
    water_consumption REAL DEFAULT 0,
    gas_consumption REAL DEFAULT 0,
    efficiency REAL DEFAULT 0,
    record_time DATETIME,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- System User Table
CREATE TABLE IF NOT EXISTS sys_user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(200) NOT NULL,
    real_name VARCHAR(50),
    phone VARCHAR(20),
    email VARCHAR(100),
    status INTEGER DEFAULT 1,
    role_id INTEGER,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- System Role Table
CREATE TABLE IF NOT EXISTS sys_role (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role_code VARCHAR(50) NOT NULL UNIQUE,
    role_name VARCHAR(50) NOT NULL,
    description TEXT,
    status INTEGER DEFAULT 1,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_production_data_well_id ON production_data(well_id);
CREATE INDEX IF NOT EXISTS idx_production_data_collect_time ON production_data(collect_time);
CREATE INDEX IF NOT EXISTS idx_alarm_record_well_id ON alarm_record(well_id);
CREATE INDEX IF NOT EXISTS idx_alarm_record_status ON alarm_record(status);
CREATE INDEX IF NOT EXISTS idx_device_well_id ON device(well_id);
CREATE INDEX IF NOT EXISTS idx_valve_control_well_id ON valve_control(well_id);
CREATE INDEX IF NOT EXISTS idx_production_report_date ON production_report(report_date);
