package com.biopharma.rdms.service;

import com.biopharma.rdms.config.TDengineConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TDengineService {

    private static final Logger logger = LoggerFactory.getLogger(TDengineService.class);

    @Autowired
    private TDengineConfig tDengineConfig;

    public void initDatabase() {
        if (!tDengineConfig.isEnabled()) {
            logger.info("TDengine is disabled, skipping database initialization");
            return;
        }
        Connection connection = null;
        Statement statement = null;
        try {
            connection = getConnection();
            statement = connection.createStatement();
            statement.execute("CREATE DATABASE IF NOT EXISTS biopharma");
            statement.execute("USE biopharma");
            statement.execute("CREATE STABLE IF NOT EXISTS experiment_monitor (" +
                    "ts TIMESTAMP, " +
                    "temperature DOUBLE, " +
                    "pressure DOUBLE, " +
                    "humidity DOUBLE) " +
                    "TAGS (experiment_id BIGINT, device_id NCHAR(50))");
            logger.info("TDengine database and stable initialized successfully");
        } catch (SQLException e) {
            logger.error("Failed to initialize TDengine database", e);
        } finally {
            closeResources(statement, connection);
        }
    }

    public void insertExperimentMonitor(Long experimentId, String deviceId,
                                        LocalDateTime timestamp, Double temperature,
                                        Double pressure, Double humidity) {
        if (!tDengineConfig.isEnabled()) {
            logger.debug("TDengine is disabled, skipping insert");
            return;
        }
        Connection connection = null;
        PreparedStatement preparedStatement = null;
        try {
            connection = getConnection();
            String sql = "INSERT INTO biopharma.experiment_monitor USING biopharma.experiment_monitor " +
                    "TAGS (?, ?) VALUES (?, ?, ?, ?)";
            preparedStatement = connection.prepareStatement(sql);
            preparedStatement.setLong(1, experimentId);
            preparedStatement.setString(2, deviceId);
            preparedStatement.setTimestamp(3, Timestamp.valueOf(timestamp));
            preparedStatement.setDouble(4, temperature);
            preparedStatement.setDouble(5, pressure);
            preparedStatement.setDouble(6, humidity);
            preparedStatement.executeUpdate();
            logger.debug("Inserted experiment monitor data for experimentId: {}", experimentId);
        } catch (SQLException e) {
            logger.error("Failed to insert experiment monitor data", e);
        } finally {
            closeResources(preparedStatement, connection);
        }
    }

    public List<Map<String, Object>> queryExperimentMonitor(Long experimentId, LocalDateTime startTime, LocalDateTime endTime) {
        List<Map<String, Object>> resultList = new ArrayList<>();
        if (!tDengineConfig.isEnabled()) {
            logger.debug("TDengine is disabled, returning empty result");
            return resultList;
        }
        Connection connection = null;
        PreparedStatement preparedStatement = null;
        ResultSet resultSet = null;
        try {
            connection = getConnection();
            String sql = "SELECT ts, temperature, pressure, humidity, device_id " +
                    "FROM biopharma.experiment_monitor WHERE experiment_id = ? " +
                    "AND ts >= ? AND ts <= ? ORDER BY ts DESC";
            preparedStatement = connection.prepareStatement(sql);
            preparedStatement.setLong(1, experimentId);
            preparedStatement.setTimestamp(2, Timestamp.valueOf(startTime));
            preparedStatement.setTimestamp(3, Timestamp.valueOf(endTime));
            resultSet = preparedStatement.executeQuery();
            ResultSetMetaData metaData = resultSet.getMetaData();
            int columnCount = metaData.getColumnCount();
            while (resultSet.next()) {
                Map<String, Object> row = new HashMap<>();
                for (int i = 1; i <= columnCount; i++) {
                    row.put(metaData.getColumnLabel(i), resultSet.getObject(i));
                }
                resultList.add(row);
            }
            logger.debug("Queried {} rows for experimentId: {}", resultList.size(), experimentId);
        } catch (SQLException e) {
            logger.error("Failed to query experiment monitor data", e);
        } finally {
            closeResources(resultSet, preparedStatement, connection);
        }
        return resultList;
    }

    private Connection getConnection() throws SQLException {
        return DriverManager.getConnection(
                tDengineConfig.getUrl(),
                tDengineConfig.getUsername(),
                tDengineConfig.getPassword()
        );
    }

    private void closeResources(AutoCloseable... resources) {
        for (AutoCloseable resource : resources) {
            if (resource != null) {
                try {
                    resource.close();
                } catch (Exception e) {
                    logger.warn("Failed to close resource", e);
                }
            }
        }
    }
}
