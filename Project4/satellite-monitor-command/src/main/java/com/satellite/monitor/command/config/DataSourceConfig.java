package com.satellite.monitor.command.config;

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
            log.error("数据库初始化失败", e);
        }
    }

    private void initTables() {
        try (Connection conn = DriverManager.getConnection(datasourceUrl);
             Statement stmt = conn.createStatement()) {

            String createCommandRecordTable = "CREATE TABLE IF NOT EXISTS command_record (" +
                    "id INTEGER PRIMARY KEY, " +
                    "satellite_id INTEGER, " +
                    "command_code VARCHAR(50), " +
                    "command_name VARCHAR(100), " +
                    "command_type VARCHAR(50), " +
                    "command_params TEXT, " +
                    "sender VARCHAR(50), " +
                    "operator_id VARCHAR(50), " +
                    "signature VARCHAR(200), " +
                    "status VARCHAR(20), " +
                    "retry_count INTEGER DEFAULT 0, " +
                    "max_retry INTEGER DEFAULT 3, " +
                    "send_time TIMESTAMP, " +
                    "execute_time TIMESTAMP, " +
                    "finish_time TIMESTAMP, " +
                    "execute_result TEXT, " +
                    "fail_reason TEXT, " +
                    "create_time TIMESTAMP)";
            stmt.execute(createCommandRecordTable);
            log.info("指令记录表初始化成功");

            createIndexIfNotExists(stmt, "idx_command_satellite_id", "command_record", "satellite_id");
            createIndexIfNotExists(stmt, "idx_command_status", "command_record", "status");
            createIndexIfNotExists(stmt, "idx_command_create_time", "command_record", "create_time");

        } catch (SQLException e) {
            log.error("创建数据表失败", e);
        }
    }

    private void createIndexIfNotExists(Statement stmt, String indexName, String tableName, String columnName) throws SQLException {
        String checkIndexSql = "SELECT name FROM sqlite_master WHERE type='index' AND name='" + indexName + "'";
        if (!stmt.executeQuery(checkIndexSql).next()) {
            String createIndexSql = "CREATE INDEX " + indexName + " ON " + tableName + "(" + columnName + ")";
            stmt.execute(createIndexSql);
            log.info("索引创建成功: {} on {}.{}", indexName, tableName, columnName);
        }
    }
}
