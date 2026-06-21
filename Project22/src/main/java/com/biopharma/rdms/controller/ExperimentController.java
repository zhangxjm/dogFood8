package com.biopharma.rdms.controller;

import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.Experiment;
import com.biopharma.rdms.service.ExperimentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/experiment")
public class ExperimentController {

    @Autowired
    private ExperimentService experimentService;

    @GetMapping("/list")
    public Result<List<Experiment>> list() {
        try {
            List<Experiment> list = experimentService.list();
            return Result.success(list);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/listByDrug/{drugId}")
    public Result<List<Experiment>> listByDrug(@PathVariable Long drugId) {
        try {
            List<Experiment> list = experimentService.listByDrugId(drugId);
            return Result.success(list);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/listByTeam/{teamId}")
    public Result<List<Experiment>> listByTeam(@PathVariable Long teamId) {
        try {
            List<Experiment> list = experimentService.listByTeamId(teamId);
            return Result.success(list);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/save")
    public Result<Experiment> save(@RequestBody Experiment experiment) {
        try {
            Experiment saved = experimentService.save(experiment);
            return Result.success(saved);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/get/{id}")
    public Result<Experiment> getById(@PathVariable Long id) {
        try {
            Experiment experiment = experimentService.getById(id);
            return Result.success(experiment);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        try {
            experimentService.delete(id);
            return Result.success();
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PutMapping("/updateProgress/{id}")
    public Result<Experiment> updateProgress(@PathVariable Long id, @RequestBody Map<String, Integer> params) {
        try {
            Integer progress = params.get("progress");
            Experiment updated = experimentService.updateProgress(id, progress);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
