package com.satellite.monitor.processor.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.File;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

@Slf4j
@Configuration
public class DataSourceConfig {

    @Value("${spring.datasource.url}")
    private String datasourceUrl;

    @PostConstruct
    public void init() {
        try {
            String dbPath = datasourceUrl.replace("jdbc:sqlite:", "");
            File dbFile = new File(dbPath);
            File dataDir = dbFile.getParentFile();
            if (dataDir != null && !dataDir.exists()) {
                boolean created = dataDir.mkdirs();
                log.info("数据目录创建结果: {}", created);
            }
            initTables();
        } catch (Exception e) {
            log.error("数据库初始化失败", e);
        }
    }

    private void initTables() {
        try (Connection conn = DriverManager.getConnection(datasourceUrl);
             Statement stmt = conn.createStatement()) {

            String createAttitudeTable = "CREATE TABLE IF NOT EXISTS attitude_data (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "roll_angle DOUBLE, " +
                    "pitch_angle DOUBLE, " +
                    "yaw_angle DOUBLE, " +
                    "roll_rate DOUBLE, " +
                    "pitch_rate DOUBLE, " +
                    "yaw_rate DOUBLE, " +
                    "control_mode VARCHAR(50), " +
                    "collect_time TIMESTAMP, " +
                    "create_time TIMESTAMP, " +
                    "deleted INTEGER DEFAULT 0)";
            stmt.execute(createAttitudeTable);
            log.info("卫星姿态数据表初始化完成");

            String createOrbitTable = "CREATE TABLE IF NOT EXISTS orbit_data (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "semi_major_axis DOUBLE, " +
                    "eccentricity DOUBLE, " +
                    "inclination DOUBLE, " +
                    "raan DOUBLE, " +
                    "arg_perigee DOUBLE, " +
                    "true_anomaly DOUBLE, " +
                    "position_x DOUBLE, " +
                    "position_y DOUBLE, " +
                    "position_z DOUBLE, " +
                    "velocity_x DOUBLE, " +
                    "velocity_y DOUBLE, " +
                    "velocity_z DOUBLE, " +
                    "collect_time TIMESTAMP, " +
                    "create_time TIMESTAMP, " +
                    "deleted INTEGER DEFAULT 0)";
            stmt.execute(createOrbitTable);
            log.info("卫星轨道数据表初始化完成");

            String createPayloadTable = "CREATE TABLE IF NOT EXISTS payload_data (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "payload_name VARCHAR(100), " +
                    "payload_type VARCHAR(100), " +
                    "payload_status VARCHAR(50), " +
                    "operating_temperature DOUBLE, " +
                    "power_consumption DOUBLE, " +
                    "data_output TEXT, " +
                    "collect_time TIMESTAMP, " +
                    "create_time TIMESTAMP, " +
                    "deleted INTEGER DEFAULT 0)";
            stmt.execute(createPayloadTable);
            log.info("卫星载荷数据表初始化完成");

            createIndexIfNotExists(stmt, "idx_attitude_satellite_id", "attitude_data", "satellite_id");
            createIndexIfNotExists(stmt, "idx_attitude_collect_time", "attitude_data", "collect_time");
            createIndexIfNotExists(stmt, "idx_orbit_satellite_id", "orbit_data", "satellite_id");
            createIndexIfNotExists(stmt, "idx_orbit_collect_time", "orbit_data", "collect_time");
            createIndexIfNotExists(stmt, "idx_payload_satellite_id", "payload_data", "satellite_id");
            createIndexIfNotExists(stmt, "idx_payload_collect_time", "payload_data", "collect_time");

        } catch (SQLException e) {
            log.error("数据表创建失败", e);
        }
    }

    private void createIndexIfNotExists(Statement stmt, String indexName, String tableName, String columnName) throws SQLException {
        String checkIndexSql = "SELECT name FROM sqlite_master WHERE type='index' AND name='" + indexName + "'";
        if (!stmt.executeQuery(checkIndexSql).next()) {
            String createIndexSql = "CREATE INDEX " + indexName + " ON " + tableName + "(" + columnName + ")";
            stmt.execute(createIndexSql);
            log.info("索引 {} 创建成功，位于表 {}.{}", indexName, tableName, columnName);
        }
    }
}
