package com.power.dispatch.controller;

import com.power.dispatch.common.Result;
import com.power.dispatch.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/overview")
    public Result<Map<String, Object>> getOverview() {
        return Result.success(dashboardService.getOverview());
    }

    @GetMapping("/load-trend")
    public Result<List<Map<String, Object>>> getLoadTrend(
            @RequestParam(defaultValue = "R001") String regionCode,
            @RequestParam(defaultValue = "7") Integer days) {
        return Result.success(dashboardService.getLoadTrend(regionCode, days));
    }

    @GetMapping("/substation-status")
    public Result<Map<String, Object>> getSubstationStatus() {
        return Result.success(dashboardService.getSubstationStatusStats());
    }

    @GetMapping("/industry-consumption")
    public Result<List<Map<String, Object>>> getIndustryConsumption() {
        return Result.success(dashboardService.getIndustryConsumptionStats());
    }

    @GetMapping("/loss-ranking")
    public Result<List<Map<String, Object>>> getLossRanking() {
        return Result.success(dashboardService.getLossRanking());
    }

    @GetMapping("/region-stats")
    public Result<List<Map<String, Object>>> getRegionSubstationStats() {
        return Result.success(dashboardService.getRegionSubstationStats());
    }

    @GetMapping("/abnormal-type")
    public Result<List<Map<String, Object>>> getAbnormalTypeStats() {
        return Result.success(dashboardService.getAbnormalTypeStats());
    }
}
