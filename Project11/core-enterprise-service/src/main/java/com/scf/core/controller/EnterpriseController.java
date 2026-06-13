package com.scf.core.controller;

import com.scf.common.model.Result;
import com.scf.core.entity.Enterprise;
import com.scf.core.service.EnterpriseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/enterprise")
public class EnterpriseController {

    @Autowired
    private EnterpriseService enterpriseService;

    @PostMapping("/save")
    public Result<Enterprise> save(@RequestBody Enterprise enterprise) {
        return Result.ok(enterpriseService.save(enterprise));
    }

    @GetMapping("/{id}")
    public Result<Enterprise> findById(@PathVariable Long id) {
        return Result.ok(enterpriseService.findById(id).orElse(null));
    }

    @GetMapping("/list")
    public Result<List<Enterprise>> findAll(@RequestParam(required = false) String enterpriseName) {
        return Result.ok(enterpriseService.findByName(enterpriseName));
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        boolean deleted = enterpriseService.delete(id);
        if (!deleted) {
            return Result.fail("企业不存在");
        }
        return Result.ok("删除成功");
    }

    @PutMapping("/credit-rating")
    public Result<Enterprise> updateCreditRating(@RequestParam Long id, @RequestParam String rating) {
        Enterprise enterprise = enterpriseService.updateCreditRating(id, rating);
        if (enterprise == null) {
            return Result.fail("企业不存在");
        }
        return Result.ok(enterprise);
    }
}
