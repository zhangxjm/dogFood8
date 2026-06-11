package com.satellite.monitor.diagnosis.controller;

import com.satellite.monitor.common.result.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@RestController
@RequestMapping("/api/satellites")
public class SatelliteController {

    private static final Map<String, Map<String, Object>> SATELLITE_MAP = new ConcurrentHashMap<>();

    static {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        SATELLITE_MAP.put("SAT001", Map.of(
                "id", "SAT001",
                "name", "东方红五号",
                "status", "normal",
                "statusText", "正常运行",
                "orbitType", "地球同步轨道",
                "altitude", 35786,
                "battery", 98,
                "temperature", 15,
                "lastUpdate", LocalDateTime.now().format(formatter)
        ));
        SATELLITE_MAP.put("SAT002", Map.of(
                "id", "SAT002",
                "name", "北斗三号G3",
                "status", "normal",
                "statusText", "正常运行",
                "orbitType", "中地球轨道",
                "altitude", 21500,
                "battery", 95,
                "temperature", 12,
                "lastUpdate", LocalDateTime.now().format(formatter)
        ));
        SATELLITE_MAP.put("SAT003", Map.of(
                "id", "SAT003",
                "name", "高分七号",
                "status", "warning",
                "statusText", "异常告警",
                "orbitType", "太阳同步轨道",
                "altitude", 506,
                "battery", 76,
                "temperature", 28,
                "lastUpdate", LocalDateTime.now().format(formatter)
        ));
    }

    @GetMapping
    public Result<List<Map<String, Object>>> getSatellites() {
        log.info("查询卫星列表");
        return Result.success(new ArrayList<>(SATELLITE_MAP.values()));
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> getSatelliteById(@PathVariable String id) {
        log.info("查询卫星详情 - ID: {}", id);
        Map<String, Object> satellite = SATELLITE_MAP.get(id);
        if (satellite == null) {
            return Result.fail("卫星不存在");
        }
        return Result.success(satellite);
    }
}
