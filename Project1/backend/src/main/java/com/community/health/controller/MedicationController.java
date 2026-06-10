package com.community.health.controller;

import com.community.health.common.PageResult;
import com.community.health.common.Result;
import com.community.health.entity.MedicationRecord;
import com.community.health.service.MedicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/medications")
public class MedicationController {

    @Autowired
    private MedicationService medicationService;

    @GetMapping
    public Result<PageResult<MedicationRecord>> getMedicationList(
            @RequestParam(required = false) Long patientId,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        return Result.success(medicationService.getMedicationList(patientId, pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<MedicationRecord> getMedicationById(@PathVariable Long id) {
        MedicationRecord record = medicationService.getMedicationById(id);
        if (record == null) {
            return Result.error("用药记录不存在");
        }
        return Result.success(record);
    }

    @GetMapping("/patient/{patientId}")
    public Result<List<MedicationRecord>> getPatientMedications(@PathVariable Long patientId) {
        return Result.success(medicationService.getPatientMedications(patientId));
    }

    @GetMapping("/patient/{patientId}/active")
    public Result<List<MedicationRecord>> getActiveMedications(@PathVariable Long patientId) {
        return Result.success(medicationService.getActiveMedications(patientId));
    }

    @PostMapping
    public Result<MedicationRecord> createMedication(@RequestBody MedicationRecord record) {
        return Result.success("创建成功", medicationService.createMedication(record));
    }

    @PutMapping("/{id}")
    public Result<MedicationRecord> updateMedication(@PathVariable Long id, @RequestBody MedicationRecord record) {
        MedicationRecord updated = medicationService.updateMedication(id, record);
        if (updated == null) {
            return Result.error("用药记录不存在");
        }
        return Result.success("更新成功", updated);
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteMedication(@PathVariable Long id) {
        if (medicationService.deleteMedication(id)) {
            return Result.success();
        }
        return Result.error("删除失败");
    }
}
