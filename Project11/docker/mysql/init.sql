CREATE DATABASE IF NOT EXISTS scf_canal;
USE scf_canal;

CREATE TABLE IF NOT EXISTS t_enterprise_sync (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    enterprise_name VARCHAR(200),
    unified_social_code VARCHAR(50),
    legal_person VARCHAR(100),
    contact_phone VARCHAR(50),
    address VARCHAR(500),
    credit_rating VARCHAR(10),
    enterprise_type VARCHAR(30),
    status INT DEFAULT 1,
    create_time DATETIME,
    update_time DATETIME
);

CREATE TABLE IF NOT EXISTS t_order_sync (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_no VARCHAR(50),
    distributor_id BIGINT,
    core_enterprise_id BIGINT,
    product_name VARCHAR(200),
    quantity INT,
    unit_price DECIMAL(15,2),
    total_amount DECIMAL(15,2),
    order_status VARCHAR(30),
    create_time DATETIME,
    update_time DATETIME
);

CREATE TABLE IF NOT EXISTS t_financing_sync (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_no VARCHAR(50),
    distributor_id BIGINT,
    receivable_id BIGINT,
    financing_amount DECIMAL(15,2),
    financing_rate DECIMAL(5,2),
    financing_period INT,
    status VARCHAR(30),
    create_time DATETIME,
    update_time DATETIME
);

INSERT INTO t_enterprise_sync (enterprise_name, unified_social_code, legal_person, contact_phone, credit_rating, enterprise_type, status, create_time, update_time)
VALUES
('Huawei Technologies', '9144030071526726XG', 'Ren Zhengfei', '13800138001', 'AAA', 'CORE', 1, NOW(), NOW()),
('ZTE Corporation', '9144030071526726XH', 'Li Zixue', '13800138002', 'AA', 'CORE', 1, NOW(), NOW()),
('Distributor Alpha', '9144030071526726XA', 'Wang Ming', '13900139001', 'A', 'DISTRIBUTOR', 1, NOW(), NOW()),
('Distributor Beta', '9144030071526726XB', 'Li Hua', '13900139002', 'BBB', 'DISTRIBUTOR', 1, NOW(), NOW()),
('SCF Logistics Co', '9144030071526726XC', 'Zhang Wei', '13700137001', 'A', 'LOGISTICS', 1, NOW(), NOW());

INSERT INTO t_order_sync (order_no, distributor_id, core_enterprise_id, product_name, quantity, unit_price, total_amount, order_status, create_time, update_time)
VALUES
('ORD20240101001', 3, 1, '5G Base Station Module', 100, 5000.00, 500000.00, 'COMPLETED', NOW(), NOW()),
('ORD20240102001', 4, 2, 'Fiber Optic Cable', 500, 200.00, 100000.00, 'SHIPPED', NOW(), NOW()),
('ORD20240103001', 3, 1, 'Server Rack', 50, 8000.00, 400000.00, 'CONFIRMED', NOW(), NOW());

INSERT INTO t_financing_sync (application_no, distributor_id, receivable_id, financing_amount, financing_rate, financing_period, status, create_time, update_time)
VALUES
('FIN20240101001', 3, 1, 500000.00, 5.50, 90, 'DISBURSED', NOW(), NOW()),
('FIN20240102001', 4, 2, 200000.00, 6.00, 60, 'APPROVED', NOW(), NOW());
