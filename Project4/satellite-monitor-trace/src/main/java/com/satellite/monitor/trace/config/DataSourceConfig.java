package com.satellite.monitor.trace.config;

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
                log.info("数据目录创建成功: {}", created);
            }
            initTables();
        } catch (Exception e) {
            log.error("初始化数据库失败", e);
        }
    }

    private void initTables() {
        try (Connection conn = DriverManager.getConnection(datasourceUrl);
             Statement stmt = conn.createStatement()) {

            String createTelemetryDataTable = "CREATE TABLE IF NOT EXISTS telemetry_data (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "data_source VARCHAR(100), " +
                    "station_code VARCHAR(50), " +
                    "battery_voltage DOUBLE, " +
                    "battery_current DOUBLE, " +
                    "temperature DOUBLE, " +
                    "solar_panel_voltage DOUBLE, " +
                    "solar_panel_current DOUBLE, " +
                    "raw_data TEXT, " +
                    "collect_time TIMESTAMP, " +
                    "create_time TIMESTAMP)";
            stmt.execute(createTelemetryDataTable);
            log.info("遥测数据表初始化完成");

            String createAttitudeDataTable = "CREATE TABLE IF NOT EXISTS attitude_data (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "station_code VARCHAR(50), " +
                    "roll_angle DOUBLE, " +
                    "pitch_angle DOUBLE, " +
                    "yaw_angle DOUBLE, " +
                    "roll_rate DOUBLE, " +
                    "pitch_rate DOUBLE, " +
                    "yaw_rate DOUBLE, " +
                    "control_mode VARCHAR(50), " +
                    "collect_time TIMESTAMP, " +
                    "create_time TIMESTAMP)";
            stmt.execute(createAttitudeDataTable);
            log.info("姿态数据表初始化完成");

            String createOrbitDataTable = "CREATE TABLE IF NOT EXISTS orbit_data (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "station_code VARCHAR(50), " +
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
                    "create_time TIMESTAMP)";
            stmt.execute(createOrbitDataTable);
            log.info("轨道数据表初始化完成");

            String createPayloadDataTable = "CREATE TABLE IF NOT EXISTS payload_data (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "station_code VARCHAR(50), " +
                    "payload_name VARCHAR(100), " +
                    "payload_type VARCHAR(50), " +
                    "payload_status VARCHAR(50), " +
                    "operating_temperature DOUBLE, " +
                    "power_consumption DOUBLE, " +
                    "data_output TEXT, " +
                    "collect_time TIMESTAMP, " +
                    "create_time TIMESTAMP)";
            stmt.execute(createPayloadDataTable);
            log.info("载荷数据表初始化完成");

            String createFaultAlertTable = "CREATE TABLE IF NOT EXISTS fault_alert (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "station_code VARCHAR(50), " +
                    "fault_code VARCHAR(50), " +
                    "fault_name VARCHAR(100), " +
                    "fault_level VARCHAR(20), " +
                    "fault_description TEXT, " +
                    "fault_source VARCHAR(100), " +
                    "status VARCHAR(20), " +
                    "alert_time TIMESTAMP, " +
                    "handle_time TIMESTAMP, " +
                    "handle_result TEXT, " +
                    "create_time TIMESTAMP, " +
                    "update_time TIMESTAMP)";
            stmt.execute(createFaultAlertTable);
            log.info("故障告警表初始化完成");

            String createCommandRecordTable = "CREATE TABLE IF NOT EXISTS command_record (" +
                    "id BIGINT PRIMARY KEY, " +
                    "satellite_id BIGINT, " +
                    "station_code VARCHAR(50), " +
                    "command_code VARCHAR(50), " +
                    "command_name VARCHAR(100), " +
                    "command_type VARCHAR(50), " +
                    "command_params TEXT, " +
                    "sender VARCHAR(50), " +
                    "status VARCHAR(20), " +
                    "send_time TIMESTAMP, " +
                    "execute_time TIMESTAMP, " +
                    "finish_time TIMESTAMP, " +
                    "execute_result TEXT, " +
                    "create_time TIMESTAMP)";
            stmt.execute(createCommandRecordTable);
            log.info("指令记录表初始化完成");

            createIndexIfNotExists(stmt, "idx_telemetry_satellite", "telemetry_data", "satellite_id");
            createIndexIfNotExists(stmt, "idx_telemetry_station", "telemetry_data", "station_code");
            createIndexIfNotExists(stmt, "idx_telemetry_collect_time", "telemetry_data", "collect_time");
            createIndexIfNotExists(stmt, "idx_attitude_satellite", "attitude_data", "satellite_id");
            createIndexIfNotExists(stmt, "idx_attitude_station", "attitude_data", "station_code");
            createIndexIfNotExists(stmt, "idx_attitude_collect_time", "attitude_data", "collect_time");
            createIndexIfNotExists(stmt, "idx_orbit_satellite", "orbit_data", "satellite_id");
            createIndexIfNotExists(stmt, "idx_orbit_station", "orbit_data", "station_code");
            createIndexIfNotExists(stmt, "idx_orbit_collect_time", "orbit_data", "collect_time");
            createIndexIfNotExists(stmt, "idx_payload_satellite", "payload_data", "satellite_id");
            createIndexIfNotExists(stmt, "idx_payload_station", "payload_data", "station_code");
            createIndexIfNotExists(stmt, "idx_payload_collect_time", "payload_data", "collect_time");
            createIndexIfNotExists(stmt, "idx_fault_satellite", "fault_alert", "satellite_id");
            createIndexIfNotExists(stmt, "idx_fault_station", "fault_alert", "station_code");
            createIndexIfNotExists(stmt, "idx_fault_alert_time", "fault_alert", "alert_time");
            createIndexIfNotExists(stmt, "idx_command_satellite", "command_record", "satellite_id");
            createIndexIfNotExists(stmt, "idx_command_station", "command_record", "station_code");
            createIndexIfNotExists(stmt, "idx_command_send_time", "command_record", "send_time");

            log.info("所有数据表和索引初始化完成");
        } catch (SQLException e) {
            log.error("创建数据表失败", e);
        }
    }

    private void createIndexIfNotExists(Statement stmt, String indexName, String tableName, String columnName) throws SQLException {
        String checkIndexSql = "SELECT name FROM sqlite_master WHERE type='index' AND name='" + indexName + "'";
        if (!stmt.executeQuery(checkIndexSql).next()) {
            String createIndexSql = "CREATE INDEX " + indexName + " ON " + tableName + "(" + columnName + ")";
            stmt.execute(createIndexSql);
            log.info("索引 {}.{} 创建成功", tableName, indexName);
        }
    }
}
