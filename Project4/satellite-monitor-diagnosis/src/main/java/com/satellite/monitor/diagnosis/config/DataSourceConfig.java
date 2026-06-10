package com.satellite.monitor.diagnosis.config;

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
                log.info("数据目录创建: {}", created);
            }
            initTables();
        } catch (Exception e) {
            log.error("数据库初始化失败", e);
        }
    }

    private void initTables() {
        try (Connection conn = DriverManager.getConnection(datasourceUrl);
             Statement stmt = conn.createStatement()) {

            String createFaultAlertTable = "CREATE TABLE IF NOT EXISTS fault_alert (" +
                    "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                    "satellite_id INTEGER, " +
                    "fault_code VARCHAR(50), " +
                    "fault_name VARCHAR(100), " +
                    "fault_level VARCHAR(20), " +
                    "fault_description TEXT, " +
                    "fault_source VARCHAR(50), " +
                    "status VARCHAR(20) DEFAULT '未处理', " +
                    "alert_time TIMESTAMP, " +
                    "handle_time TIMESTAMP, " +
                    "handle_result TEXT, " +
                    "create_time TIMESTAMP, " +
                    "update_time TIMESTAMP)";
            stmt.execute(createFaultAlertTable);
            log.info("故障告警表初始化完成");

            createIndexIfNotExists(stmt, "idx_fault_satellite_id", "fault_alert", "satellite_id");
            createIndexIfNotExists(stmt, "idx_fault_level", "fault_alert", "fault_level");
            createIndexIfNotExists(stmt, "idx_fault_alert_time", "fault_alert", "alert_time");
            createIndexIfNotExists(stmt, "idx_fault_status", "fault_alert", "status");

        } catch (SQLException e) {
            log.error("创建表失败", e);
        }
    }

    private void createIndexIfNotExists(Statement stmt, String indexName, String tableName, String columnName) throws SQLException {
        String checkIndexSql = "SELECT name FROM sqlite_master WHERE type='index' AND name='" + indexName + "'";
        if (!stmt.executeQuery(checkIndexSql).next()) {
            String createIndexSql = "CREATE INDEX " + indexName + " ON " + tableName + "(" + columnName + ")";
            stmt.execute(createIndexSql);
            log.info("索引 {} 创建成功 {}.{}", indexName, tableName, columnName);
        }
    }
}
