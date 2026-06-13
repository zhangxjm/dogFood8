package com.scf.asset.controller;

import com.scf.asset.entity.FinancingRecord;
import com.scf.asset.service.FinancingRecordService;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/financing-record")
public class FinancingRecordController {

    @Autowired
    private FinancingRecordService financingRecordService;

    @GetMapping("/{id}")
    public Result<FinancingRecord> findById(@PathVariable Long id) {
        return Result.ok(financingRecordService.findById(id).orElse(null));
    }

    @GetMapping("/applicant/{applicantId}")
    public Result<List<FinancingRecord>> findByApplicantId(@PathVariable Long applicantId) {
        return Result.ok(financingRecordService.findByApplicantId(applicantId));
    }

    @GetMapping("/status/{status}")
    public Result<List<FinancingRecord>> findByFinancingStatus(@PathVariable String status) {
        return Result.ok(financingRecordService.findByFinancingStatus(status));
    }

    @GetMapping("/list")
    public Result<List<FinancingRecord>> list() {
        return Result.ok(financingRecordService.findAll());
    }

    @PutMapping("/disburse/{id}")
    public Result<FinancingRecord> disburse(@PathVariable Long id) {
        FinancingRecord record = financingRecordService.disburse(id);
        if (record == null) {
            return Result.fail("融资记录不存在");
        }
        return Result.ok(record);
    }

    @PutMapping("/repay/{id}")
    public Result<FinancingRecord> repay(@PathVariable Long id, @RequestParam BigDecimal amount) {
        FinancingRecord record = financingRecordService.repay(id, amount);
        if (record == null) {
            return Result.fail("融资记录不存在");
        }
        return Result.ok(record);
    }
}
