package com.satellite.monitor.collection.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.File;
import java.io.IOException;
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
                log.info("Data directory created: {}", created);
            }
            initTables();
        } catch (Exception e) {
            log.error("Failed to initialize database", e);
        }
    }

    private void initTables() {
        try (Connection conn = DriverManager.getConnection(datasourceUrl);
             Statement stmt = conn.createStatement()) {

            String createStationTable = "CREATE TABLE IF NOT EXISTS station (" +
                    "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                    "station_code VARCHAR(50) NOT NULL UNIQUE, " +
                    "station_name VARCHAR(100) NOT NULL, " +
                    "location VARCHAR(200), " +
                    "longitude DOUBLE, " +
                    "latitude DOUBLE, " +
                    "status INTEGER DEFAULT 1, " +
                    "description TEXT, " +
                    "create_time TIMESTAMP, " +
                    "update_time TIMESTAMP, " +
                    "deleted INTEGER DEFAULT 0)";
            stmt.execute(createStationTable);
            log.info("Station table initialized");

            String createTelemetryTable = "CREATE TABLE IF NOT EXISTS telemetry_raw_data (" +
                    "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                    "station_code VARCHAR(50) NOT NULL, " +
                    "satellite_id VARCHAR(50), " +
                    "data_type VARCHAR(50), " +
                    "payload TEXT, " +
                    "collect_time TIMESTAMP, " +
                    "create_time TIMESTAMP)";
            stmt.execute(createTelemetryTable);
            log.info("Telemetry raw data table initialized");

            createIndexIfNotExists(stmt, "idx_telemetry_station_code", "telemetry_raw_data", "station_code");
            createIndexIfNotExists(stmt, "idx_telemetry_collect_time", "telemetry_raw_data", "collect_time");
            createIndexIfNotExists(stmt, "idx_station_code", "station", "station_code");

        } catch (SQLException e) {
            log.error("Failed to create tables", e);
        }
    }

    private void createIndexIfNotExists(Statement stmt, String indexName, String tableName, String columnName) throws SQLException {
        String checkIndexSql = "SELECT name FROM sqlite_master WHERE type='index' AND name='" + indexName + "'";
        if (!stmt.executeQuery(checkIndexSql).next()) {
            String createIndexSql = "CREATE INDEX " + indexName + " ON " + tableName + "(" + columnName + ")";
            stmt.execute(createIndexSql);
            log.info("Index {} created on {}.{}", indexName, tableName, columnName);
        }
    }
}
