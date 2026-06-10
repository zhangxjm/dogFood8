package com.power.dispatch.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.power.dispatch.common.PageResult;
import com.power.dispatch.common.Result;
import com.power.dispatch.entity.IndustrialConsumption;
import com.power.dispatch.mapper.IndustrialConsumptionMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/industrial")
public class IndustrialController {

    @Autowired
    private IndustrialConsumptionMapper industrialConsumptionMapper;

    @GetMapping("/page")
    public Result<PageResult<IndustrialConsumption>> page(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String regionCode,
            @RequestParam(required = false) Integer isAbnormal) {
        LambdaQueryWrapper<IndustrialConsumption> wrapper = new LambdaQueryWrapper<>();
        if (regionCode != null && !regionCode.isEmpty()) {
            wrapper.eq(IndustrialConsumption::getRegionCode, regionCode);
        }
        if (isAbnormal != null) {
            wrapper.eq(IndustrialConsumption::getIsAbnormal, isAbnormal);
        }
        wrapper.orderByDesc(IndustrialConsumption::getDataTime);
        IPage<IndustrialConsumption> result = industrialConsumptionMapper.selectPage(new Page<>(page, size), wrapper);
        return Result.success(PageResult.of(
                result.getTotal(), result.getPages(), result.getCurrent(), result.getSize(), result.getRecords()));
    }

    @GetMapping("/industry-stats")
    public Result<List<Map<String, Object>>> getIndustryStats(
            @RequestParam(defaultValue = "") String date) {
        if (date.isEmpty()) {
            date = java.time.LocalDate.now().toString();
        }
        return Result.success(industrialConsumptionMapper.getIndustryConsumptionStats(date));
    }

    @GetMapping("/top-regions")
    public Result<List<Map<String, Object>>> getTopRegions(
            @RequestParam(defaultValue = "7") Integer days) {
        java.time.LocalDateTime end = java.time.LocalDateTime.now();
        java.time.LocalDateTime start = end.minusDays(days);
        return Result.success(industrialConsumptionMapper.getTopConsumptionRegions(start, end));
    }
}
