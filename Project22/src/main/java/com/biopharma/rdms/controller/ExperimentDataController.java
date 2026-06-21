package com.biopharma.rdms.controller;

import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.ExperimentData;
import com.biopharma.rdms.service.ExperimentDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/experimentData")
public class ExperimentDataController {

    @Autowired
    private ExperimentDataService experimentDataService;

    @GetMapping("/listByExperiment/{experimentId}")
    public Result<List<ExperimentData>> listByExperiment(@PathVariable Long experimentId) {
        try {
            List<ExperimentData> list = experimentDataService.listByExperimentId(experimentId);
            return Result.success(list);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/save")
    public Result<ExperimentData> save(@RequestBody ExperimentData experimentData) {
        try {
            ExperimentData saved = experimentDataService.save(experimentData);
            return Result.success(saved);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/get/{id}")
    public Result<ExperimentData> getById(@PathVariable Long id) {
        try {
            ExperimentData data = experimentDataService.getById(id);
            return Result.success(data);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        try {
            experimentDataService.delete(id);
            return Result.success();
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
