package com.community.health.controller;

import com.community.health.common.PageResult;
import com.community.health.common.Result;
import com.community.health.entity.Patient;
import com.community.health.service.PatientService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/patients")
public class PatientController {

    @Autowired
    private PatientService patientService;

    @GetMapping
    public Result<PageResult<Patient>> getPatientList(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String diseaseType,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        return Result.success(patientService.getPatientList(name, diseaseType, status, pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<Patient> getPatientById(@PathVariable Long id) {
        Patient patient = patientService.getPatientById(id);
        if (patient == null) {
            return Result.error("患者不存在");
        }
        return Result.success(patient);
    }

    @GetMapping("/idcard/{idCard}")
    public Result<Patient> getPatientByIdCard(@PathVariable String idCard) {
        Patient patient = patientService.getPatientByIdCard(idCard);
        if (patient == null) {
            return Result.error("患者不存在");
        }
        return Result.success(patient);
    }

    @PostMapping
    public Result<Patient> createPatient(@RequestBody Patient patient) {
        Patient existing = patientService.getPatientByIdCard(patient.getIdCard());
        if (existing != null) {
            return Result.error("身份证号已存在");
        }
        return Result.success("创建成功", patientService.createPatient(patient));
    }

    @PutMapping("/{id}")
    public Result<Patient> updatePatient(@PathVariable Long id, @RequestBody Patient patient) {
        Patient updated = patientService.updatePatient(id, patient);
        if (updated == null) {
            return Result.error("患者不存在");
        }
        return Result.success("更新成功", updated);
    }

    @DeleteMapping("/{id}")
    public Result<Void> deletePatient(@PathVariable Long id) {
        if (patientService.deletePatient(id)) {
            return Result.success();
        }
        return Result.error("删除失败");
    }

    @GetMapping("/doctor/{doctorId}")
    public Result<List<Patient>> getPatientsByDoctor(@PathVariable Long doctorId) {
        return Result.success(patientService.getPatientsByDoctor(doctorId));
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getPatientStatistics() {
        return Result.success(patientService.getPatientStatistics());
    }
}
