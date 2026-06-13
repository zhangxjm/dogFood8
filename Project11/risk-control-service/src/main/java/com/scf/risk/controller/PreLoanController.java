package com.scf.risk.controller;

import com.scf.common.model.Result;
import com.scf.risk.entity.RiskAssessment;
import com.scf.risk.service.RiskAssessmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@RestController
@RequestMapping("/pre-loan")
public class PreLoanController {

    @Autowired
    private RiskAssessmentService riskAssessmentService;

    @PostMapping("/assess")
    public Result<Map<String, Object>> assess(@RequestBody Map<String, Object> form) {
        Long enterpriseId = form.get("enterpriseId") != null ? Long.valueOf(form.get("enterpriseId").toString()) : null;
        BigDecimal amount = form.get("amount") != null ? new BigDecimal(form.get("amount").toString()) : BigDecimal.ZERO;
        Integer term = form.get("term") != null ? Integer.valueOf(form.get("term").toString()) : 0;

        Map<String, Object> result = new LinkedHashMap<>();
        int baseScore = 50;
        if (amount.compareTo(BigDecimal.ZERO) > 0) {
            baseScore += 15;
        }
        if (term != null && term > 0) {
            baseScore += 10;
        }
        baseScore += new Random().nextInt(20);
        if (baseScore > 100) baseScore = 100;
        if (baseScore < 0) baseScore = 0;

        result.put("riskScore", baseScore);
        String level;
        String suggestion;
        if (baseScore <= 30) { level = "LOW"; suggestion = "低风险，建议直接通过"; }
        else if (baseScore <= 50) { level = "MEDIUM"; suggestion = "中低风险，补充材料后可通过"; }
        else if (baseScore <= 70) { level = "HIGH"; suggestion = "较高风险，需重点核查"; }
        else { level = "CRITICAL"; suggestion = "高风险，建议拒绝"; }
        result.put("riskLevel", level);
        result.put("suggestion", suggestion);

        if (enterpriseId != null) {
            RiskAssessment assessment = new RiskAssessment();
            assessment.setEntityId(enterpriseId);
            assessment.setEntityType("ENTERPRISE");
            assessment.setAssessmentType("PRE_LOAN");
            assessment.setCreditScore(BigDecimal.valueOf(baseScore).setScale(2, RoundingMode.HALF_UP));
            assessment.setRiskLevel(level);
            assessment.setAssessmentResult(suggestion);
            assessment = riskAssessmentService.save(assessment);
            result.put("assessmentId", assessment.getId());
        }
        return Result.ok(result);
    }
}
