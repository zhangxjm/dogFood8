package com.satellite.monitor.trace.controller;

import com.satellite.monitor.common.result.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@RestController
@RequestMapping("/api/trace")
public class TraceFrontendController {

    @GetMapping("/satellite/{satelliteId}")
    public Result<List<Map<String, Object>>> querySatelliteData(
            @PathVariable String satelliteId,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {

        log.info("前端查询卫星数据, 卫星ID: {}, 开始时间: {}, 结束时间: {}", satelliteId, startTime, endTime);

        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }

        String satName = getSatelliteName(satelliteId);
        String[] dataTypes = {"遥测数据", "图像数据", "通信数据", "科学数据", "状态数据"};
        List<Map<String, Object>> traces = new ArrayList<>();
        Random random = new Random();

        for (int i = 0; i < 20; i++) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", i + 1);
            item.put("satelliteId", satelliteId);
            item.put("satelliteName", satName);
            item.put("dataType", dataTypes[random.nextInt(dataTypes.length)]);
            item.put("size", Double.parseDouble(String.format("%.2f", random.nextDouble() * 100 + 10)));
            item.put("source", "星载计算机");
            item.put("target", "地面站");
            item.put("time", LocalDateTime.now().minusMinutes(i).format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
            item.put("status", "正常");
            traces.add(item);
        }

        return Result.success(traces);
    }

    @GetMapping("/statistics/volume")
    public Result<Map<String, Object>> getDataVolume() {
        log.info("前端查询数据量统计");

        List<String> dates = new ArrayList<>();
        List<Integer> volumes = new ArrayList<>();
        Random random = new Random();

        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            dates.add(date.format(DateTimeFormatter.ofPattern("MM-dd")));
            volumes.add(120 + random.nextInt(80));
        }

        Map<String, Object> result = new HashMap<>();
        result.put("dates", dates);
        result.put("volumes", volumes);

        return Result.success(result);
    }

    private String getSatelliteName(String satelliteId) {
        switch (satelliteId) {
            case "SAT001":
                return "东方红五号";
            case "SAT002":
                return "北斗三号G3";
            case "SAT003":
                return "高分七号";
            default:
                return "未知卫星";
        }
    }
}
