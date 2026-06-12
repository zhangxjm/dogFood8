package com.scf.risk.config;

import com.scf.risk.entity.CollectionRecord;
import com.scf.risk.entity.RiskAssessment;
import com.scf.risk.entity.WarningRecord;
import com.scf.risk.entity.WarningRule;
import com.scf.risk.repository.CollectionRecordRepository;
import com.scf.risk.repository.RiskAssessmentRepository;
import com.scf.risk.repository.WarningRecordRepository;
import com.scf.risk.repository.WarningRuleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private WarningRuleRepository warningRuleRepository;

    @Autowired
    private RiskAssessmentRepository riskAssessmentRepository;

    @Autowired
    private WarningRecordRepository warningRecordRepository;

    @Autowired
    private CollectionRecordRepository collectionRecordRepository;

    @Override
    public void run(String... args) {
        initWarningRules();
        initRiskAssessments();
        initWarningRecords();
        initCollectionRecords();
    }

    private void initWarningRules() {
        if (warningRuleRepository.count() > 0) {
            return;
        }

        WarningRule rule1 = new WarningRule();
        rule1.setRuleName("信用评分阈值预警");
        rule1.setRuleCode("credit_score_threshold");
        rule1.setRuleType("PRE_LOAN");
        rule1.setConditionExpression("creditScore < threshold");
        rule1.setThreshold(new BigDecimal("60"));
        rule1.setRiskLevel("HIGH");
        rule1.setEnabled(1);
        rule1.setCreateTime(LocalDateTime.now());
        rule1.setUpdateTime(LocalDateTime.now());
        warningRuleRepository.save(rule1);

        WarningRule rule2 = new WarningRule();
        rule2.setRuleName("逾期天数预警");
        rule2.setRuleCode("overdue_days_threshold");
        rule2.setRuleType("PRE_LOAN");
        rule2.setConditionExpression("overdueDays > threshold");
        rule2.setThreshold(new BigDecimal("30"));
        rule2.setRiskLevel("CRITICAL");
        rule2.setEnabled(1);
        rule2.setCreateTime(LocalDateTime.now());
        rule2.setUpdateTime(LocalDateTime.now());
        warningRuleRepository.save(rule2);

        WarningRule rule3 = new WarningRule();
        rule3.setRuleName("资金用途异常预警");
        rule3.setRuleCode("fund_usage_abnormal");
        rule3.setRuleType("MID_LOAN");
        rule3.setConditionExpression("fundUsageDeviation > threshold");
        rule3.setThreshold(new BigDecimal("50"));
        rule3.setRiskLevel("MEDIUM");
        rule3.setEnabled(1);
        rule3.setCreateTime(LocalDateTime.now());
        rule3.setUpdateTime(LocalDateTime.now());
        warningRuleRepository.save(rule3);

        WarningRule rule4 = new WarningRule();
        rule4.setRuleName("回款延迟预警");
        rule4.setRuleCode("payment_delay");
        rule4.setRuleType("MID_LOAN");
        rule4.setConditionExpression("paymentDelayDays > threshold");
        rule4.setThreshold(new BigDecimal("15"));
        rule4.setRiskLevel("HIGH");
        rule4.setEnabled(1);
        rule4.setCreateTime(LocalDateTime.now());
        rule4.setUpdateTime(LocalDateTime.now());
        warningRuleRepository.save(rule4);

        WarningRule rule5 = new WarningRule();
        rule5.setRuleName("还款逾期超15天预警");
        rule5.setRuleCode("repayment_overdue_15days");
        rule5.setRuleType("POST_LOAN");
        rule5.setConditionExpression("repaymentOverdueDays > threshold");
        rule5.setThreshold(new BigDecimal("15"));
        rule5.setRiskLevel("CRITICAL");
        rule5.setEnabled(1);
        rule5.setCreateTime(LocalDateTime.now());
        rule5.setUpdateTime(LocalDateTime.now());
        warningRuleRepository.save(rule5);
    }

    private void initRiskAssessments() {
        if (riskAssessmentRepository.count() > 0) {
            return;
        }

        RiskAssessment assessment1 = new RiskAssessment();
        assessment1.setAssessmentNo("RA20240101001");
        assessment1.setEntityType("ENTERPRISE");
        assessment1.setEntityId(1L);
        assessment1.setEnterpriseName("测试企业A");
        assessment1.setAssessmentType("PRE_LOAN");
        assessment1.setCreditScore(new BigDecimal("78.50"));
        assessment1.setRiskLevel("MEDIUM");
        assessment1.setRiskFactors("{\"creditHistory\":true,\"financialHealth\":true}");
        assessment1.setAssessmentResult("贷前风控评估完成");
        assessment1.setCreateTime(LocalDateTime.now());
        assessment1.setUpdateTime(LocalDateTime.now());
        riskAssessmentRepository.save(assessment1);

        RiskAssessment assessment2 = new RiskAssessment();
        assessment2.setAssessmentNo("RA20240101002");
        assessment2.setEntityType("DISTRIBUTOR");
        assessment2.setEntityId(2L);
        assessment2.setEnterpriseName("测试经销商B");
        assessment2.setAssessmentType("MID_LOAN");
        assessment2.setCreditScore(new BigDecimal("85.20"));
        assessment2.setRiskLevel("LOW");
        assessment2.setRiskFactors("{\"fundUsage\":true,\"repaymentTrack\":true}");
        assessment2.setAssessmentResult("贷中风控监控完成");
        assessment2.setCreateTime(LocalDateTime.now());
        assessment2.setUpdateTime(LocalDateTime.now());
        riskAssessmentRepository.save(assessment2);
    }

    private void initWarningRecords() {
        if (warningRecordRepository.count() > 0) {
            return;
        }

        WarningRecord record1 = new WarningRecord();
        record1.setWarningNo("WN20240101001");
        record1.setRuleId(1L);
        record1.setEntityType("ENTERPRISE");
        record1.setEntityId(1L);
        record1.setEntityName("测试企业A");
        record1.setWarningLevel("HIGH");
        record1.setWarningMessage("触发预警规则: 信用评分阈值预警");
        record1.setStatus("ACTIVE");
        record1.setCreateTime(LocalDateTime.now());
        warningRecordRepository.save(record1);

        WarningRecord record2 = new WarningRecord();
        record2.setWarningNo("WN20240101002");
        record2.setRuleId(4L);
        record2.setEntityType("DISTRIBUTOR");
        record2.setEntityId(2L);
        record2.setEntityName("测试经销商B");
        record2.setWarningLevel("HIGH");
        record2.setWarningMessage("触发预警规则: 回款延迟预警");
        record2.setStatus("ACTIVE");
        record2.setCreateTime(LocalDateTime.now());
        warningRecordRepository.save(record2);

        WarningRecord record3 = new WarningRecord();
        record3.setWarningNo("WN20240101003");
        record3.setRuleId(3L);
        record3.setEntityType("ENTERPRISE");
        record3.setEntityId(1L);
        record3.setEntityName("测试企业A");
        record3.setWarningLevel("MEDIUM");
        record3.setWarningMessage("触发预警规则: 资金用途异常预警");
        record3.setStatus("RESIVED");
        record3.setResolverId(1L);
        record3.setResolveTime(LocalDateTime.now());
        record3.setCreateTime(LocalDateTime.now());
        warningRecordRepository.save(record3);
    }

    private void initCollectionRecords() {
        if (collectionRecordRepository.count() > 0) {
            return;
        }

        CollectionRecord col1 = new CollectionRecord();
        col1.setCollectionNo("COL20240101001");
        col1.setApplicationId(1L);
        col1.setDebtorName("测试企业C");
        col1.setDebtorPhone("13800138001");
        col1.setCollectionType("PHONE");
        col1.setCollectionStatus("PENDING");
        col1.setCreateTime(LocalDateTime.now());
        col1.setUpdateTime(LocalDateTime.now());
        collectionRecordRepository.save(col1);

        CollectionRecord col2 = new CollectionRecord();
        col2.setCollectionNo("COL20240101002");
        col2.setApplicationId(2L);
        col2.setDebtorName("测试经销商D");
        col2.setDebtorPhone("13800138002");
        col2.setCollectionType("LETTER");
        col2.setCollectionStatus("IN_PROGRESS");
        col2.setCollectorId(1L);
        col2.setCollectorName("催收员张三");
        col2.setCreateTime(LocalDateTime.now());
        col2.setUpdateTime(LocalDateTime.now());
        collectionRecordRepository.save(col2);
    }
}
