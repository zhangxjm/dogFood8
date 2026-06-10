INSERT OR IGNORE INTO sys_user (username, password, real_name, role, phone, email, status, create_time, update_time)
SELECT 'admin', 'e10adc3949ba59abbe56e057f20f883e', '系统管理员', 'ADMIN', '13800138000', 'admin@power.com', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM sys_user WHERE username = 'admin');

INSERT OR IGNORE INTO sys_user (username, password, real_name, role, phone, email, status, create_time, update_time)
SELECT 'dispatcher', 'e10adc3949ba59abbe56e057f20f883e', '调度员小王', 'DISPATCHER', '13800138001', 'dispatcher@power.com', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM sys_user WHERE username = 'dispatcher');

INSERT OR IGNORE INTO sys_user (username, password, real_name, role, phone, email, status, create_time, update_time)
SELECT 'operator', 'e10adc3949ba59abbe56e057f20f883e', '操作员小李', 'OPERATOR', '13800138002', 'operator@power.com', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM sys_user WHERE username = 'operator');

INSERT OR IGNORE INTO sys_user (username, password, real_name, role, phone, email, status, create_time, update_time)
SELECT 'auditor', 'e10adc3949ba59abbe56e057f20f883e', '审计员小张', 'AUDITOR', '13800138003', 'auditor@power.com', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM sys_user WHERE username = 'auditor');
