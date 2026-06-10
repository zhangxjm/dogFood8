package com.power.dispatch.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.power.dispatch.common.PageResult;
import com.power.dispatch.common.Result;
import com.power.dispatch.entity.GridLossAnalysis;
import com.power.dispatch.service.GridLossService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/loss")
public class GridLossController {

    @Autowired
    private GridLossService gridLossService;

    @GetMapping("/page")
    public Result<PageResult<GridLossAnalysis>> page(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String regionCode,
            @RequestParam(required = false) String statisticsType) {
        IPage<GridLossAnalysis> result = gridLossService.page(page, size, regionCode, statisticsType);
        return Result.success(PageResult.of(
                result.getTotal(), result.getPages(), result.getCurrent(), result.getSize(), result.getRecords()));
    }

    @PostMapping("/calculate")
    public Result<GridLossAnalysis> calculateDailyLoss(
            @RequestParam String regionCode,
            @RequestParam String regionName) {
        try {
            return Result.success(gridLossService.calculateDailyLoss(regionCode, regionName));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/trend")
    public Result<Map<String, Object>> getLossTrend(
            @RequestParam(required = false) String regionCode,
            @RequestParam(defaultValue = "30") Integer days) {
        return Result.success(gridLossService.getLossTrend(regionCode, days));
    }
}
