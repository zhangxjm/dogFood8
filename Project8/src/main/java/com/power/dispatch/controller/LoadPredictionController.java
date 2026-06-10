package com.power.dispatch.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.power.dispatch.common.PageResult;
import com.power.dispatch.common.Result;
import com.power.dispatch.entity.LoadPrediction;
import com.power.dispatch.mapper.LoadPredictionMapper;
import com.power.dispatch.service.LoadPredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/prediction")
public class LoadPredictionController {

    @Autowired
    private LoadPredictionService loadPredictionService;

    @Autowired
    private LoadPredictionMapper loadPredictionMapper;

    @PostMapping("/short-term")
    public Result<List<LoadPrediction>> shortTermPrediction(
            @RequestParam String regionCode,
            @RequestParam(defaultValue = "24") Integer hours) {
        try {
            return Result.success(loadPredictionService.shortTermPrediction(regionCode, hours));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/medium-term")
    public Result<List<LoadPrediction>> mediumTermPrediction(
            @RequestParam String regionCode,
            @RequestParam(defaultValue = "7") Integer days) {
        try {
            return Result.success(loadPredictionService.mediumTermPrediction(regionCode, days));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/page")
    public Result<PageResult<LoadPrediction>> page(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String regionCode,
            @RequestParam(required = false) Integer predictType) {
        LambdaQueryWrapper<LoadPrediction> wrapper = new LambdaQueryWrapper<>();
        if (regionCode != null && !regionCode.isEmpty()) {
            wrapper.eq(LoadPrediction::getRegionCode, regionCode);
        }
        if (predictType != null) {
            wrapper.eq(LoadPrediction::getPredictType, predictType);
        }
        wrapper.orderByDesc(LoadPrediction::getPredictTime);
        IPage<LoadPrediction> result = loadPredictionMapper.selectPage(new Page<>(page, size), wrapper);
        return Result.success(PageResult.of(
                result.getTotal(), result.getPages(), result.getCurrent(), result.getSize(), result.getRecords()));
    }

    @GetMapping("/accuracy")
    public Result<Map<String, Object>> getAccuracy(
            @RequestParam String regionCode,
            @RequestParam(defaultValue = "1") Integer predictType) {
        return Result.success(loadPredictionService.getPredictionAccuracy(regionCode, predictType));
    }
}
