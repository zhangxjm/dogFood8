package com.power.dispatch.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.power.dispatch.common.PageResult;
import com.power.dispatch.common.Result;
import com.power.dispatch.entity.LoadData;
import com.power.dispatch.mapper.LoadDataMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/load")
public class LoadDataController {

    @Autowired
    private LoadDataMapper loadDataMapper;

    @GetMapping("/page")
    public Result<PageResult<LoadData>> page(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String regionCode) {
        LambdaQueryWrapper<LoadData> wrapper = new LambdaQueryWrapper<>();
        if (regionCode != null && !regionCode.isEmpty()) {
            wrapper.eq(LoadData::getRegionCode, regionCode);
        }
        wrapper.orderByDesc(LoadData::getDataTime);
        IPage<LoadData> result = loadDataMapper.selectPage(new Page<>(page, size), wrapper);
        return Result.success(PageResult.of(
                result.getTotal(), result.getPages(), result.getCurrent(), result.getSize(), result.getRecords()));
    }

    @GetMapping("/statistics")
    public Result<List<Map<String, Object>>> getStatistics(
            @RequestParam(required = false) Integer days) {
        if (days == null) days = 7;
        LocalDateTime end = LocalDateTime.now();
        LocalDateTime start = end.minusDays(days);
        return Result.success(loadDataMapper.getLoadStatistics(start, end));
    }

    @GetMapping("/hourly-trend")
    public Result<List<Map<String, Object>>> getHourlyTrend(
            @RequestParam(defaultValue = "R001") String regionCode,
            @RequestParam(defaultValue = "7") Integer days) {
        LocalDateTime end = LocalDateTime.now();
        LocalDateTime start = end.minusDays(days);
        return Result.success(loadDataMapper.getHourlyLoadTrend(regionCode, start, end));
    }
}
