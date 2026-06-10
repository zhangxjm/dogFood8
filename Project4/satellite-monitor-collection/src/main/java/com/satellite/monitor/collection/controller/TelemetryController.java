package com.satellite.monitor.collection.controller;

import com.satellite.monitor.collection.entity.TelemetryRawData;
import com.satellite.monitor.collection.service.TelemetryRawDataService;
import com.satellite.monitor.common.result.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/telemetry")
public class TelemetryController {

    @Autowired
    private TelemetryRawDataService telemetryRawDataService;

    @PostMapping("/receive")
    public Result<Map<String, Object>> receive(@RequestBody TelemetryRawData data) {
        log.info("Receive telemetry data, stationCode: {}, satelliteId: {}", data.getStationCode(), data.getSatelliteId());
        boolean success = telemetryRawDataService.receiveData(data);
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("timestamp", System.currentTimeMillis());
        return Result.success(result);
    }

    @PostMapping("/receive/batch")
    public Result<Map<String, Object>> receiveBatch(@RequestBody List<TelemetryRawData> dataList) {
        log.info("Receive telemetry data batch, size: {}", dataList.size());
        boolean success = telemetryRawDataService.receiveBatchData(dataList);
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("count", dataList.size());
        result.put("timestamp", System.currentTimeMillis());
        return Result.success(result);
    }

    @PostMapping("/mock/{stationCode}")
    public Result<Map<String, Object>> generateMockData(@PathVariable String stationCode,
                                                        @RequestParam(defaultValue = "100") int count) {
        log.info("Generate mock telemetry data, stationCode: {}, count: {}", stationCode, count);
        List<TelemetryRawData> mockData = telemetryRawDataService.generateMockData(stationCode, count);
        boolean success = telemetryRawDataService.receiveBatchData(mockData);
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("count", mockData.size());
        result.put("stationCode", stationCode);
        result.put("timestamp", System.currentTimeMillis());
        return Result.success(result);
    }
}
