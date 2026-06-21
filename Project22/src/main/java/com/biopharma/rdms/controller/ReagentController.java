package com.biopharma.rdms.controller;

import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.Reagent;
import com.biopharma.rdms.service.ReagentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reagent")
public class ReagentController {

    @Autowired
    private ReagentService reagentService;

    @GetMapping("/list")
    public Result<List<Reagent>> list() {
        try {
            return Result.success(reagentService.list());
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/listByTeam/{teamId}")
    public Result<List<Reagent>> listByTeam(@PathVariable Long teamId) {
        try {
            return Result.success(reagentService.listByTeamId(teamId));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/save")
    public Result<Reagent> save(@RequestBody Reagent reagent) {
        try {
            return Result.success(reagentService.save(reagent));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/get/{id}")
    public Result<Reagent> getById(@PathVariable Long id) {
        try {
            return Result.success(reagentService.getById(id));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        try {
            reagentService.delete(id);
            return Result.success();
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
