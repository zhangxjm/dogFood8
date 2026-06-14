package com.oilfield.common.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;

@Component
public class DatabaseInitializer implements CommandLineRunner {
    private final JdbcTemplate jdbcTemplate;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Value("${spring.datasource.url}")
    private String datasourceUrl;

    public DatabaseInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        if (!datasourceUrl.contains("oilfield.db")) {
            return;
        }

        executeSqlScript();
        initRoleData();
        initUserData();
        initOilWellData();
        initDeviceData();
    }

    private void executeSqlScript() throws Exception {
        ClassPathResource resource = new ClassPathResource("sql/init.sql");
        if (!resource.exists()) {
            return;
        }

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
            StringBuilder sql = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty() || line.trim().startsWith("--")) {
                    continue;
                }
                sql.append(line);
                if (line.trim().endsWith(";")) {
                    try {
                        jdbcTemplate.execute(sql.toString());
                    } catch (Exception e) {
                        // Table may already exist, ignore
                    }
                    sql = new StringBuilder();
                }
            }
        }
    }

    private void initRoleData() {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM sys_role", Integer.class);
        if (count != null && count > 0) {
            return;
        }

        jdbcTemplate.update(
                "INSERT INTO sys_role (role_code, role_name, description, status, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?)",
                "admin", "系统管理员", "拥有系统所有权限", 1, LocalDateTime.now(), LocalDateTime.now());
        jdbcTemplate.update(
                "INSERT INTO sys_role (role_code, role_name, description, status, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?)",
                "engineer", "工程师", "负责生产监控和设备操作", 1, LocalDateTime.now(), LocalDateTime.now());
        jdbcTemplate.update(
                "INSERT INTO sys_role (role_code, role_name, description, status, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?)",
                "analyst", "分析师", "负责数据分析和报表查看", 1, LocalDateTime.now(), LocalDateTime.now());
    }

    private void initUserData() {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM sys_user", Integer.class);
        if (count != null && count > 0) {
            return;
        }

        String encodedPassword = passwordEncoder.encode("admin123");
        jdbcTemplate.update(
                "INSERT INTO sys_user (username, password, real_name, phone, email, status, role_id, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                "admin", encodedPassword, "管理员", "13800138000", "admin@oilfield.com", 1, 1, LocalDateTime.now(), LocalDateTime.now());

        encodedPassword = passwordEncoder.encode("123456");
        jdbcTemplate.update(
                "INSERT INTO sys_user (username, password, real_name, phone, email, status, role_id, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                "engineer", encodedPassword, "工程师", "13800138001", "engineer@oilfield.com", 1, 2, LocalDateTime.now(), LocalDateTime.now());
    }

    private void initOilWellData() {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM oil_well", Integer.class);
        if (count != null && count > 0) {
            return;
        }

        String[] wellNos = {"YJ-001", "YJ-002", "YJ-003", "YJ-004", "YJ-005", "YJ-006", "YJ-007", "YJ-008"};
        String[] wellNames = {"一号油井", "二号油井", "三号油井", "四号油井", "五号油井", "六号油井", "七号油井", "八号油井"};
        String[] locations = {"东区A区块", "东区B区块", "西区A区块", "西区B区块", "南区A区块", "南区B区块", "北区A区块", "北区B区块"};

        for (int i = 0; i < wellNos.length; i++) {
            jdbcTemplate.update(
                    "INSERT INTO oil_well (well_no, well_name, location, max_pressure, min_pressure, max_flow, min_flow, max_temperature, min_temperature, status, description, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    wellNos[i], wellNames[i], locations[i], 35.0, 5.0, 200.0, 10.0, 80.0, 20.0, 1,
                    wellNames[i] + " - 生产运行中", LocalDateTime.now(), LocalDateTime.now());
        }
    }

    private void initDeviceData() {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM device", Integer.class);
        if (count != null && count > 0) {
            return;
        }

        String[] wellNos = {"YJ-001", "YJ-002", "YJ-003", "YJ-004", "YJ-005", "YJ-006", "YJ-007", "YJ-008"};

        for (int i = 0; i < wellNos.length; i++) {
            long wellId = i + 1L;
            jdbcTemplate.update(
                    "INSERT INTO device (well_id, device_no, device_name, device_type, status, location, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    wellId, "VALVE-" + wellNos[i], "进口阀门", "valve", 1, "井口", LocalDateTime.now(), LocalDateTime.now());
            jdbcTemplate.update(
                    "INSERT INTO device (well_id, device_no, device_name, device_type, status, location, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    wellId, "PUMP-" + wellNos[i], "抽油泵", "pump", 1, "井下", LocalDateTime.now(), LocalDateTime.now());
            jdbcTemplate.update(
                    "INSERT INTO device (well_id, device_no, device_name, device_type, status, location, create_time, update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    wellId, "SENSOR-" + wellNos[i], "压力传感器", "sensor", 1, "井口", LocalDateTime.now(), LocalDateTime.now());
        }
    }
}
