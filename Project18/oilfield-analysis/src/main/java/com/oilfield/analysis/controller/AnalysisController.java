package com.oilfield.analysis.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.oilfield.analysis.service.AnalysisService;
import com.oilfield.common.entity.EnergyData;
import com.oilfield.common.entity.ProductionReport;
import com.oilfield.common.result.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {
    @Autowired
    private AnalysisService analysisService;

    @GetMapping("/report/page")
    public Result<Page<ProductionReport>> getReportPage(
            @RequestParam(required = false) String reportType,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(analysisService.getReportPage(reportType, startDate, endDate, page, size));
    }

    @PostMapping("/report/daily")
    public Result<ProductionReport> generateDailyReport(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date) {
        return Result.success(analysisService.generateDailyReport(date));
    }

    @GetMapping("/production/trend")
    public Result<Map<String, Object>> getProductionTrend(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        return Result.success(analysisService.getProductionTrend(startTime, endTime));
    }

    @GetMapping("/production/ranking")
    public Result<List<Map<String, Object>>> getWellProductionRanking(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        return Result.success(analysisService.getWellProductionRanking(startTime, endTime));
    }

    @GetMapping("/energy/analysis")
    public Result<Map<String, Object>> getEnergyAnalysis(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        return Result.success(analysisService.getEnergyAnalysis(startTime, endTime));
    }

    @GetMapping("/energy/list")
    public Result<List<EnergyData>> getEnergyDataList(
            @RequestParam(required = false) Long wellId,
            @RequestParam(defaultValue = "100") int limit) {
        return Result.success(analysisService.getEnergyDataList(wellId, limit));
    }

    @GetMapping("/comprehensive")
    public Result<Map<String, Object>> getComprehensiveAnalysis(
            @RequestParam(defaultValue = "7") int days) {
        return Result.success(analysisService.getComprehensiveAnalysis(days));
    }

    @GetMapping("/quick/trend")
    public Result<Map<String, Object>> getQuickTrend() {
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(7);
        return Result.success(analysisService.getProductionTrend(startTime, endTime));
    }

    @GetMapping("/quick/energy")
    public Result<Map<String, Object>> getQuickEnergyAnalysis() {
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(7);
        return Result.success(analysisService.getEnergyAnalysis(startTime, endTime));
    }
}
