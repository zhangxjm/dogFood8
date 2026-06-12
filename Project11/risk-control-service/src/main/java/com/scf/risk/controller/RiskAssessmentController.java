package com.scf.risk.controller;

import com.scf.common.model.Result;
import com.scf.risk.entity.RiskAssessment;
import com.scf.risk.service.RiskAssessmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/risk-assessment")
public class RiskAssessmentController {

    @Autowired
    private RiskAssessmentService riskAssessmentService;

    @PostMapping("/pre-loan")
    public Result<RiskAssessment> preLoanAssess(@RequestBody Map<String, Object> params) {
        Long entityId = Long.valueOf(params.get("entityId").toString());
        String entityType = params.get("entityType").toString();
        String enterpriseName = params.get("enterpriseName").toString();
        RiskAssessment assessment = riskAssessmentService.preLoanAssess(entityId, entityType, enterpriseName);
        return Result.ok(assessment);
    }

    @PostMapping("/mid-loan")
    public Result<RiskAssessment> midLoanMonitor(@RequestBody Map<String, Object> params) {
        Long entityId = Long.valueOf(params.get("entityId").toString());
        String entityType = params.get("entityType").toString();
        String enterpriseName = params.get("enterpriseName").toString();
        RiskAssessment assessment = riskAssessmentService.midLoanMonitor(entityId, entityType, enterpriseName);
        return Result.ok(assessment);
    }

    @PostMapping("/post-loan")
    public Result<String> postLoanAssess(@RequestBody Map<String, Object> params) {
        Long applicationId = Long.valueOf(params.get("applicationId").toString());
        String debtorName = params.get("debtorName").toString();
        String debtorPhone = params.get("debtorPhone").toString();
        riskAssessmentService.postLoanCollect(applicationId, debtorName, debtorPhone);
        return Result.ok("催收任务已创建");
    }

    @GetMapping("/{id}")
    public Result<RiskAssessment> findById(@PathVariable Long id) {
        RiskAssessment assessment = riskAssessmentService.findById(id);
        if (assessment != null) {
            return Result.ok(assessment);
        }
        return Result.fail("评估记录不存在");
    }

    @GetMapping("/list")
    public Result<List<RiskAssessment>> findAll() {
        return Result.ok(riskAssessmentService.findAll());
    }

    @GetMapping("/entity/{entityId}/{entityType}")
    public Result<List<RiskAssessment>> findByEntity(@PathVariable Long entityId, @PathVariable String entityType) {
        return Result.ok(riskAssessmentService.findByEntityIdAndEntityType(entityId, entityType));
    }
}
