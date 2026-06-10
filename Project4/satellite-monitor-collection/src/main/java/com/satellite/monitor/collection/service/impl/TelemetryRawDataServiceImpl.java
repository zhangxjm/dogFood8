package com.satellite.monitor.collection.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.satellite.monitor.collection.entity.TelemetryRawData;
import com.satellite.monitor.collection.mapper.TelemetryRawDataMapper;
import com.satellite.monitor.collection.producer.TelemetryMqProducer;
import com.satellite.monitor.collection.queue.TelemetryDataQueue;
import com.satellite.monitor.collection.service.TelemetryRawDataService;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Slf4j
@Service
public class TelemetryRawDataServiceImpl extends ServiceImpl<TelemetryRawDataMapper, TelemetryRawData> implements TelemetryRawDataService {

    @Autowired
    private TelemetryDataQueue telemetryDataQueue;

    @Autowired
    private TelemetryMqProducer telemetryMqProducer;

    private final Random random = new Random();

    @Override
    public boolean receiveData(TelemetryRawData data) {
        if (data.getCollectTime() == null) {
            data.setCollectTime(LocalDateTime.now());
        }
        if (data.getCreateTime() == null) {
            data.setCreateTime(LocalDateTime.now());
        }
        boolean result = telemetryDataQueue.offer(data);
        if (!result) {
            log.warn("Telemetry data queue is full, dropping data from station: {}", data.getStationCode());
        }
        return result;
    }

    @Override
    @GlobalTransactional(name = "receiveBatchData", rollbackFor = Exception.class)
    public boolean receiveBatchData(List<TelemetryRawData> dataList) {
        LocalDateTime now = LocalDateTime.now();
        for (TelemetryRawData data : dataList) {
            if (data.getCollectTime() == null) {
                data.setCollectTime(now);
            }
            if (data.getCreateTime() == null) {
                data.setCreateTime(now);
            }
        }
        boolean result = telemetryDataQueue.offerBatch(dataList);
        if (!result) {
            log.warn("Telemetry data queue is full, dropping batch data, size: {}", dataList.size());
        }
        return result;
    }

    @Override
    public List<TelemetryRawData> generateMockData(String stationCode, int count) {
        List<TelemetryRawData> dataList = new ArrayList<>(count);
        LocalDateTime now = LocalDateTime.now();
        String[] dataTypes = {"TEMPERATURE", "VOLTAGE", "CURRENT", "PRESSURE", "ATTITUDE", "SIGNAL"};
        String[] satelliteIds = {"SAT-001", "SAT-002", "SAT-003", "SAT-004", "SAT-005"};

        for (int i = 0; i < count; i++) {
            TelemetryRawData data = new TelemetryRawData();
            data.setStationCode(stationCode);
            data.setSatelliteId(satelliteIds[random.nextInt(satelliteIds.length)]);
            data.setDataType(dataTypes[random.nextInt(dataTypes.length)]);
            data.setPayload(generatePayload());
            data.setCollectTime(now.plusNanos(i * 1000));
            data.setCreateTime(now);
            dataList.add(data);
        }
        return dataList;
    }

    private String generatePayload() {
        StringBuilder sb = new StringBuilder();
        sb.append("{\"timestamp\":").append(System.currentTimeMillis()).append(",");
        sb.append("\"value\":").append(String.format("%.2f", random.nextDouble() * 100)).append(",");
        sb.append("\"unit\":\"").append(getRandomUnit()).append("\",");
        sb.append("\"status\":\"NORMAL\",");
        sb.append("\"uuid\":\"").append(UUID.randomUUID().toString()).append("\"}");
        return sb.toString();
    }

    private String getRandomUnit() {
        String[] units = {"°C", "V", "A", "kPa", "deg", "dBm"};
        return units[random.nextInt(units.length)];
    }
}
