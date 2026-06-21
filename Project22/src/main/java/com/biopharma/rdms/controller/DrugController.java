package com.biopharma.rdms.controller;

import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.Drug;
import com.biopharma.rdms.service.DrugService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drug")
public class DrugController {

    @Autowired
    private DrugService drugService;

    @GetMapping("/list")
    public Result<List<Drug>> list() {
        try {
            List<Drug> list = drugService.list();
            return Result.success(list);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/listByTeam/{teamId}")
    public Result<List<Drug>> listByTeam(@PathVariable Long teamId) {
        try {
            List<Drug> list = drugService.listByTeamId(teamId);
            return Result.success(list);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/save")
    public Result<Drug> save(@RequestBody Drug drug) {
        try {
            Drug saved = drugService.save(drug);
            return Result.success(saved);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/get/{id}")
    public Result<Drug> getById(@PathVariable Long id) {
        try {
            Drug drug = drugService.getById(id);
            return Result.success(drug);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        try {
            drugService.delete(id);
            return Result.success();
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
