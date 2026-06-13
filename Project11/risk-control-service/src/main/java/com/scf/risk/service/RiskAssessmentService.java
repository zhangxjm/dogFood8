package com.scf.risk.service;

import com.scf.risk.entity.CollectionRecord;
import com.scf.risk.entity.RiskAssessment;
import com.scf.risk.repository.CollectionRecordRepository;
import com.scf.risk.repository.RiskAssessmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class RiskAssessmentService {

    @Autowired
    private RiskAssessmentRepository riskAssessmentRepository;

    @Autowired
    private CollectionRecordRepository collectionRecordRepository;

    public RiskAssessment preLoanAssess(Long entityId, String entityType, String enterpriseName) {
        RiskAssessment assessment = new RiskAssessment();
        assessment.setAssessmentNo("RA" + System.currentTimeMillis());
        assessment.setEntityId(entityId);
        assessment.setEntityType(entityType);
        assessment.setEnterpriseName(enterpriseName);
        assessment.setAssessmentType("PRE_LOAN");

        double score = 60 + Math.random() * 35;
        BigDecimal creditScore = BigDecimal.valueOf(score).setScale(2, BigDecimal.ROUND_HALF_UP);
        assessment.setCreditScore(creditScore);
        assessment.setRiskLevel(determineRiskLevel(creditScore));
        assessment.setRiskFactors("{\"creditHistory\":true,\"financialHealth\":true}");
        assessment.setAssessmentResult("贷前风控评估完成");
        assessment.setCreateTime(LocalDateTime.now());
        assessment.setUpdateTime(LocalDateTime.now());

        return riskAssessmentRepository.save(assessment);
    }

    public RiskAssessment midLoanMonitor(Long entityId, String entityType, String enterpriseName) {
        RiskAssessment assessment = new RiskAssessment();
        assessment.setAssessmentNo("RA" + System.currentTimeMillis());
        assessment.setEntityId(entityId);
        assessment.setEntityType(entityType);
        assessment.setEnterpriseName(enterpriseName);
        assessment.setAssessmentType("MID_LOAN");

        double score = 55 + Math.random() * 35;
        BigDecimal creditScore = BigDecimal.valueOf(score).setScale(2, BigDecimal.ROUND_HALF_UP);
        assessment.setCreditScore(creditScore);
        assessment.setRiskLevel(determineRiskLevel(creditScore));
        assessment.setRiskFactors("{\"fundUsage\":true,\"repaymentTrack\":true}");
        assessment.setAssessmentResult("贷中风控监控完成");
        assessment.setCreateTime(LocalDateTime.now());
        assessment.setUpdateTime(LocalDateTime.now());

        return riskAssessmentRepository.save(assessment);
    }

    public CollectionRecord postLoanCollect(Long applicationId, String debtorName, String debtorPhone) {
        CollectionRecord record = new CollectionRecord();
        record.setCollectionNo("COL" + System.currentTimeMillis());
        record.setApplicationId(applicationId);
        record.setDebtorName(debtorName);
        record.setDebtorPhone(debtorPhone);
        record.setCollectionType("PHONE");
        record.setCollectionStatus("PENDING");
        record.setCreateTime(LocalDateTime.now());
        record.setUpdateTime(LocalDateTime.now());

        return collectionRecordRepository.save(record);
    }

    public RiskAssessment findById(Long id) {
        return riskAssessmentRepository.findById(id).orElse(null);
    }

    public List<RiskAssessment> findAll() {
        return riskAssessmentRepository.findAll();
    }

    public List<RiskAssessment> findByEntityIdAndEntityType(Long entityId, String entityType) {
        return riskAssessmentRepository.findByEntityIdAndEntityType(entityId, entityType);
    }

    public List<RiskAssessment> findByAssessmentType(String assessmentType) {
        return riskAssessmentRepository.findByAssessmentType(assessmentType);
    }

    public RiskAssessment save(RiskAssessment assessment) {
        if (assessment.getCreateTime() == null) {
            assessment.setCreateTime(LocalDateTime.now());
        }
        assessment.setUpdateTime(LocalDateTime.now());
        if (assessment.getAssessmentNo() == null) {
            assessment.setAssessmentNo("RA" + System.currentTimeMillis());
        }
        return riskAssessmentRepository.save(assessment);
    }

    private String determineRiskLevel(BigDecimal creditScore) {
        double score = creditScore.doubleValue();
        if (score > 80) {
            return "LOW";
        } else if (score > 60) {
            return "MEDIUM";
        } else if (score > 40) {
            return "HIGH";
        } else {
            return "CRITICAL";
        }
    }
}
