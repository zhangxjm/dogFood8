package com.community.health.controller;

import com.community.health.common.PageResult;
import com.community.health.common.Result;
import com.community.health.entity.VitalSigns;
import com.community.health.service.VitalSignsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/vital-signs")
public class VitalSignsController {

    @Autowired
    private VitalSignsService vitalSignsService;

    @GetMapping
    public Result<PageResult<VitalSigns>> getVitalSignsList(
            @RequestParam(required = false) Long patientId,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        return Result.success(vitalSignsService.getVitalSignsList(patientId, pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<VitalSigns> getVitalSignsById(@PathVariable Long id) {
        VitalSigns record = vitalSignsService.getVitalSignsById(id);
        if (record == null) {
            return Result.error("体征记录不存在");
        }
        return Result.success(record);
    }

    @GetMapping("/patient/{patientId}")
    public Result<List<VitalSigns>> getPatientVitalSigns(@PathVariable Long patientId) {
        return Result.success(vitalSignsService.getPatientVitalSigns(patientId));
    }

    @GetMapping("/patient/{patientId}/latest")
    public Result<VitalSigns> getLatestVitalSigns(@PathVariable Long patientId) {
        return Result.success(vitalSignsService.getLatestVitalSigns(patientId));
    }

    @GetMapping("/patient/{patientId}/date-range")
    public Result<List<VitalSigns>> getVitalSignsByDateRange(
            @PathVariable Long patientId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return Result.success(vitalSignsService.getVitalSignsByDateRange(patientId, startDate, endDate));
    }

    @PostMapping
    public Result<VitalSigns> createVitalSigns(@RequestBody VitalSigns vitalSigns) {
        return Result.success("创建成功", vitalSignsService.createVitalSigns(vitalSigns));
    }

    @PutMapping("/{id}")
    public Result<VitalSigns> updateVitalSigns(@PathVariable Long id, @RequestBody VitalSigns vitalSigns) {
        VitalSigns updated = vitalSignsService.updateVitalSigns(id, vitalSigns);
        if (updated == null) {
            return Result.error("体征记录不存在");
        }
        return Result.success("更新成功", updated);
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteVitalSigns(@PathVariable Long id) {
        if (vitalSignsService.deleteVitalSigns(id)) {
            return Result.success();
        }
        return Result.error("删除失败");
    }

    @GetMapping("/patient/{patientId}/trend")
    public Result<Map<String, Object>> getVitalSignsTrend(
            @PathVariable Long patientId,
            @RequestParam(defaultValue = "30") int days) {
        return Result.success(vitalSignsService.getVitalSignsTrend(patientId, days));
    }
}
