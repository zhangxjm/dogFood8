package com.biopharma.rdms.controller;

import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.ClinicalData;
import com.biopharma.rdms.service.ClinicalDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clinicalData")
public class ClinicalDataController {

    @Autowired
    private ClinicalDataService clinicalDataService;

    @GetMapping("/list")
    public Result<List<ClinicalData>> list() {
        try {
            return Result.success(clinicalDataService.list());
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/listByDrug/{drugId}")
    public Result<List<ClinicalData>> listByDrug(@PathVariable Long drugId) {
        try {
            return Result.success(clinicalDataService.listByDrugId(drugId));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/listByPatient/{patientId}")
    public Result<List<ClinicalData>> listByPatient(@PathVariable String patientId) {
        try {
            return Result.success(clinicalDataService.listByPatientId(patientId));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/save")
    public Result<ClinicalData> save(@RequestBody ClinicalData clinicalData) {
        try {
            return Result.success(clinicalDataService.save(clinicalData));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/get/{id}")
    public Result<ClinicalData> getById(@PathVariable Long id) {
        try {
            return Result.success(clinicalDataService.getById(id));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        try {
            clinicalDataService.delete(id);
            return Result.success();
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
