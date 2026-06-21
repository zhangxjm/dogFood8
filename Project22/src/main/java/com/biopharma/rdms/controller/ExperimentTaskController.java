package com.biopharma.rdms.controller;

import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.ExperimentTask;
import com.biopharma.rdms.service.ExperimentTaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/task")
public class ExperimentTaskController {

    @Autowired
    private ExperimentTaskService experimentTaskService;

    @GetMapping("/listByExperiment/{experimentId}")
    public Result<List<ExperimentTask>> listByExperiment(@PathVariable Long experimentId) {
        try {
            return Result.success(experimentTaskService.listByExperimentId(experimentId));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/save")
    public Result<ExperimentTask> save(@RequestBody ExperimentTask task) {
        try {
            return Result.success(experimentTaskService.save(task));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PutMapping("/updateStatus/{id}")
    public Result<ExperimentTask> updateStatus(@PathVariable Long id, @RequestParam String status) {
        try {
            return Result.success(experimentTaskService.updateStatus(id, status));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        try {
            experimentTaskService.delete(id);
            return Result.success();
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
