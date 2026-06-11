package com.satellite.monitor.diagnosis.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.satellite.monitor.common.entity.FaultAlert;
import com.satellite.monitor.common.result.Result;
import com.satellite.monitor.diagnosis.mapper.FaultAlertMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/faults")
public class FaultController {

    @Autowired
    private FaultAlertMapper faultAlertMapper;

    @GetMapping
    public Result<List<FaultAlert>> getFaults(
            @RequestParam(required = false) String satelliteId,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "20") Integer pageSize) {
        log.info("查询故障列表 - 卫星ID: {}, 级别: {}, 状态: {}", satelliteId, level, status);
        LambdaQueryWrapper<FaultAlert> wrapper = new LambdaQueryWrapper<>();
        if (satelliteId != null) {
            wrapper.eq(FaultAlert::getSatelliteId, satelliteId);
        }
        if (level != null) {
            wrapper.eq(FaultAlert::getFaultLevel, level);
        }
        if (status != null) {
            wrapper.eq(FaultAlert::getStatus, status);
        }
        if (startTime != null) {
            wrapper.ge(FaultAlert::getAlertTime, startTime);
        }
        if (endTime != null) {
            wrapper.le(FaultAlert::getAlertTime, endTime);
        }
        wrapper.orderByDesc(FaultAlert::getAlertTime);
        Page<FaultAlert> page = new Page<>(pageNum, pageSize);
        faultAlertMapper.selectPage(page, wrapper);
        return Result.success(page.getRecords());
    }

    @GetMapping("/{id}")
    public Result<FaultAlert> getFaultById(@PathVariable Long id) {
        log.info("查询故障详情 - ID: {}", id);
        FaultAlert faultAlert = faultAlertMapper.selectById(id);
        if (faultAlert == null) {
            return Result.fail("故障记录不存在");
        }
        return Result.success(faultAlert);
    }
}
