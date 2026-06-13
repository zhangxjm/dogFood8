package com.scf.distributor.controller;

import com.scf.common.model.Result;
import com.scf.distributor.entity.FinancingApplication;
import com.scf.distributor.entity.FundFlow;
import com.scf.distributor.service.FinancingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/financing")
public class FinancingController {

    @Autowired
    private FinancingService financingService;

    @PostMapping("/save")
    public Result<FinancingApplication> save(@RequestBody FinancingApplication application) {
        return Result.ok(financingService.save(application));
    }

    @GetMapping("/{id}")
    public Result<FinancingApplication> findById(@PathVariable Long id) {
        return financingService.findById(id)
                .map(Result::ok)
                .orElse(Result.fail("融资申请不存在"));
    }

    @GetMapping("/distributor/{distributorId}")
    public Result<List<FinancingApplication>> findByDistributorId(@PathVariable Long distributorId) {
        return Result.ok(financingService.findByDistributorId(distributorId));
    }

    @GetMapping("/list")
    public Result<List<FinancingApplication>> list() {
        return Result.ok(financingService.findAll());
    }

    @PutMapping("/approve/{id}")
    public Result<FinancingApplication> approve(@PathVariable Long id, @RequestParam(required = false) BigDecimal riskScore) {
        if (riskScore == null) riskScore = BigDecimal.ZERO;
        FinancingApplication app = financingService.approve(id, riskScore);
        if (app != null) {
            return Result.ok(app);
        }
        return Result.fail("融资申请不存在");
    }

    @PutMapping("/{id}/approve")
    public Result<FinancingApplication> approveById(@PathVariable Long id) {
        FinancingApplication app = financingService.approve(id, BigDecimal.ZERO);
        if (app != null) {
            return Result.ok(app);
        }
        return Result.fail("融资申请不存在");
    }

    @PutMapping("/reject/{id}")
    public Result<FinancingApplication> reject(@PathVariable Long id) {
        FinancingApplication app = financingService.reject(id);
        if (app != null) {
            return Result.ok(app);
        }
        return Result.fail("融资申请不存在");
    }

    @PutMapping("/{id}/reject")
    public Result<FinancingApplication> rejectById(@PathVariable Long id) {
        FinancingApplication app = financingService.reject(id);
        if (app != null) {
            return Result.ok(app);
        }
        return Result.fail("融资申请不存在");
    }

    @PostMapping("/disburse/{id}")
    public Result<FinancingApplication> disburse(@PathVariable Long id, @RequestBody FundFlow fundFlow) {
        FinancingApplication app = financingService.disburse(id, fundFlow);
        if (app != null) {
            return Result.ok(app);
        }
        return Result.fail("融资申请不存在");
    }
}
