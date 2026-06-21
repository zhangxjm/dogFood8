package com.biopharma.rdms.controller;

import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.ExperimentWorkflow;
import com.biopharma.rdms.service.ExperimentWorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workflow")
public class ExperimentWorkflowController {

    @Autowired
    private ExperimentWorkflowService experimentWorkflowService;

    @GetMapping("/list")
    public Result<List<ExperimentWorkflow>> list() {
        try {
            return Result.success(experimentWorkflowService.list());
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/save")
    public Result<ExperimentWorkflow> save(@RequestBody ExperimentWorkflow workflow) {
        try {
            return Result.success(experimentWorkflowService.save(workflow));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/get/{id}")
    public Result<ExperimentWorkflow> getById(@PathVariable Long id) {
        try {
            return Result.success(experimentWorkflowService.getById(id));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        try {
            experimentWorkflowService.delete(id);
            return Result.success();
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
