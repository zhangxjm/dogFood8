CREATE TABLE IF NOT EXISTS sys_user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    real_name VARCHAR(50),
    role VARCHAR(20) DEFAULT 'OPERATOR',
    phone VARCHAR(20),
    email VARCHAR(100),
    status INTEGER DEFAULT 1,
    create_time TIMESTAMP,
    update_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS region_info (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_code VARCHAR(20) NOT NULL UNIQUE,
    region_name VARCHAR(50) NOT NULL,
    parent_code VARCHAR(20),
    region_level INTEGER DEFAULT 1,
    area REAL DEFAULT 0,
    population INTEGER DEFAULT 0,
    longitude REAL,
    latitude REAL,
    description TEXT,
    status INTEGER DEFAULT 1,
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS substation (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    station_code VARCHAR(20) NOT NULL UNIQUE,
    station_name VARCHAR(100) NOT NULL,
    station_type VARCHAR(50),
    region_code VARCHAR(20),
    region_name VARCHAR(50),
    address TEXT,
    longitude REAL,
    latitude REAL,
    rated_capacity REAL DEFAULT 0,
    current_load REAL DEFAULT 0,
    load_rate REAL DEFAULT 0,
    voltage_level INTEGER DEFAULT 110,
    transformer_model VARCHAR(100),
    run_status INTEGER DEFAULT 1,
    control_status INTEGER DEFAULT 0,
    switch_status INTEGER DEFAULT 1,
    remark TEXT,
    create_time TIMESTAMP,
    update_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS load_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_code VARCHAR(20),
    region_name VARCHAR(50),
    data_time TIMESTAMP,
    active_load REAL DEFAULT 0,
    reactive_load REAL DEFAULT 0,
    voltage REAL DEFAULT 0,
    current REAL DEFAULT 0,
    power_factor REAL DEFAULT 0,
    frequency REAL DEFAULT 0,
    load_level INTEGER DEFAULT 0,
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_load_data_region_time ON load_data(region_code, data_time);

CREATE TABLE IF NOT EXISTS weather_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_code VARCHAR(20),
    region_name VARCHAR(50),
    data_time TIMESTAMP,
    temperature REAL DEFAULT 0,
    humidity REAL DEFAULT 0,
    wind_speed REAL DEFAULT 0,
    wind_direction INTEGER DEFAULT 0,
    pressure REAL DEFAULT 0,
    precipitation REAL DEFAULT 0,
    weather_type INTEGER DEFAULT 0,
    weather_desc VARCHAR(50),
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_weather_data_region_time ON weather_data(region_code, data_time);

CREATE TABLE IF NOT EXISTS industrial_consumption (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enterprise_code VARCHAR(20),
    enterprise_name VARCHAR(100),
    industry_type VARCHAR(50),
    region_code VARCHAR(20),
    data_time TIMESTAMP,
    active_power REAL DEFAULT 0,
    reactive_power REAL DEFAULT 0,
    voltage REAL DEFAULT 0,
    current REAL DEFAULT 0,
    power_factor REAL DEFAULT 0,
    daily_consumption REAL DEFAULT 0,
    peak_load REAL DEFAULT 0,
    valley_load REAL DEFAULT 0,
    is_abnormal INTEGER DEFAULT 0,
    abnormal_type VARCHAR(50),
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_industrial_time ON industrial_consumption(data_time);

CREATE TABLE IF NOT EXISTS load_prediction (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_code VARCHAR(20),
    region_name VARCHAR(50),
    predict_time TIMESTAMP,
    predict_value REAL DEFAULT 0,
    predict_upper REAL DEFAULT 0,
    predict_lower REAL DEFAULT 0,
    actual_value REAL,
    error_rate REAL,
    predict_type INTEGER DEFAULT 1,
    predict_horizon INTEGER DEFAULT 24,
    model_name VARCHAR(50),
    model_version VARCHAR(20),
    temperature REAL,
    humidity REAL,
    weather_factor REAL DEFAULT 1,
    is_holiday INTEGER DEFAULT 0,
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_prediction_region_time ON load_prediction(region_code, predict_time);

CREATE TABLE IF NOT EXISTS control_command (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    command_no VARCHAR(50) NOT NULL UNIQUE,
    command_type VARCHAR(50),
    target_type VARCHAR(50),
    target_id INTEGER,
    target_code VARCHAR(50),
    target_name VARCHAR(100),
    operation_type VARCHAR(50),
    operation_param TEXT,
    command_content TEXT,
    issuer_id INTEGER,
    issuer_name VARCHAR(50),
    issue_time TIMESTAMP,
    approver_id INTEGER,
    approver_name VARCHAR(50),
    approve_time TIMESTAMP,
    approve_status INTEGER DEFAULT 0,
    approve_remark TEXT,
    executor_id INTEGER,
    executor_name VARCHAR(50),
    execute_time TIMESTAMP,
    execute_status INTEGER DEFAULT 0,
    execute_result TEXT,
    command_hash VARCHAR(100),
    previous_hash VARCHAR(100),
    is_isolation INTEGER DEFAULT 0,
    isolation_reason TEXT,
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_command_status ON control_command(approve_status, execute_status);

CREATE TABLE IF NOT EXISTS grid_loss_analysis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_code VARCHAR(20),
    region_name VARCHAR(50),
    statistics_type VARCHAR(20),
    statistics_time TIMESTAMP,
    supply_power REAL DEFAULT 0,
    sale_power REAL DEFAULT 0,
    loss_power REAL DEFAULT 0,
    loss_rate REAL DEFAULT 0,
    theoretical_loss REAL DEFAULT 0,
    management_loss REAL DEFAULT 0,
    line_loss REAL DEFAULT 0,
    transformer_loss REAL DEFAULT 0,
    distribution_loss REAL DEFAULT 0,
    loss_reason TEXT,
    optimize_suggestion TEXT,
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_loss_region_time ON grid_loss_analysis(region_code, statistics_time);

CREATE TABLE IF NOT EXISTS abnormal_electricity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_type VARCHAR(50),
    target_id INTEGER,
    target_code VARCHAR(50),
    target_name VARCHAR(100),
    region_code VARCHAR(20),
    abnormal_type VARCHAR(50),
    abnormal_desc TEXT,
    abnormal_time TIMESTAMP,
    abnormal_value REAL DEFAULT 0,
    threshold_value REAL DEFAULT 0,
    severity_level INTEGER DEFAULT 1,
    handle_status INTEGER DEFAULT 0,
    handle_measures TEXT,
    handler_id INTEGER,
    handler_name VARCHAR(50),
    handle_time TIMESTAMP,
    handle_result TEXT,
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_abnormal_status ON abnormal_electricity(handle_status, severity_level);

CREATE TABLE IF NOT EXISTS operation_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    username VARCHAR(50),
    module VARCHAR(50),
    operation VARCHAR(100),
    method VARCHAR(200),
    params TEXT,
    ip VARCHAR(50),
    status INTEGER DEFAULT 1,
    error_msg TEXT,
    cost_time INTEGER DEFAULT 0,
    create_time TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_log_user_time ON operation_log(user_id, create_time);
