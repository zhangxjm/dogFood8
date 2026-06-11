package com.satellite.monitor.diagnosis.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.satellite.monitor.common.entity.FaultAlert;
import com.satellite.monitor.common.result.Result;
import com.satellite.monitor.diagnosis.service.FaultDiagnosisService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/diagnosis")
public class FaultDiagnosisController {

    @Autowired
    private FaultDiagnosisService faultDiagnosisService;

    @GetMapping("/history")
    public Result<Page<FaultAlert>> getFaultHistory(
            @RequestParam(required = false) Long satelliteId,
            @RequestParam(required = false) String faultLevel,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "20") Integer pageSize) {
        log.info("查询故障历史 - 卫星ID: {}, 级别: {}, 状态: {}", satelliteId, faultLevel, status);
        Page<FaultAlert> page = faultDiagnosisService.getFaultHistory(
                satelliteId, faultLevel, status, startTime, endTime, pageNum, pageSize);
        return Result.success(page);
    }

    @GetMapping("/alerts/realtime")
    public Result<List<FaultAlert>> getRealTimeAlerts(
            @RequestParam(required = false, defaultValue = "50") Integer limit) {
        log.info("查询实时告警列表 - 限制数量: {}", limit);
        List<FaultAlert> alerts = faultDiagnosisService.getRealTimeAlerts(limit);
        return Result.success(alerts);
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getFaultStatistics() {
        log.info("查询故障告警统计");
        Map<String, Object> statistics = faultDiagnosisService.getFaultStatistics();
        return Result.success(statistics);
    }

    @GetMapping("/statistics/time-range")
    public Result<Map<String, Object>> getFaultStatisticsByTimeRange(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        log.info("按时间范围查询故障统计 - 开始: {}, 结束: {}", startTime, endTime);
        Map<String, Object> statistics = faultDiagnosisService.getFaultStatisticsByTimeRange(startTime, endTime);
        return Result.success(statistics);
    }

    @GetMapping("/statistics/level")
    public Result<List<Map<String, Object>>> getFaultLevelStats() {
        log.info("查询故障级别统计");
        Map<String, Object> stats = faultDiagnosisService.getFaultStatistics();
        List<Map<String, Object>> levelStats = new ArrayList<>();
        levelStats.add(Map.of("value", stats.getOrDefault("level1Count", 1), "name", "严重"));
        levelStats.add(Map.of("value", stats.getOrDefault("level2Count", 3), "name", "警告"));
        levelStats.add(Map.of("value", stats.getOrDefault("level3Count", 5), "name", "一般"));
        levelStats.add(Map.of("value", stats.getOrDefault("level4Count", 2), "name", "轻微"));
        return Result.success(levelStats);
    }

    @GetMapping("/{id}")
    public Result<FaultAlert> getById(@PathVariable Long id) {
        log.info("查询故障详情 - ID: {}", id);
        FaultAlert alert = faultDiagnosisService.getById(id);
        if (alert == null) {
            return Result.fail("故障告警不存在");
        }
        return Result.success(alert);
    }

    @PutMapping("/handle/{id}")
    public Result<String> handleFaultAlert(
            @PathVariable Long id,
            @RequestParam String handleResult) {
        log.info("处理故障告警 - ID: {}, 处理结果: {}", id, handleResult);
        boolean success = faultDiagnosisService.handleFaultAlert(id, handleResult);
        if (success) {
            return Result.success("故障告警处理成功");
        }
        return Result.fail("故障告警处理失败");
    }

    @GetMapping("/list")
    public Result<List<FaultAlert>> list() {
        log.info("查询所有故障告警");
        List<FaultAlert> alerts = faultDiagnosisService.list();
        return Result.success(alerts);
    }
}
