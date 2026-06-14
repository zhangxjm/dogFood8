package com.crossborder.service;

import com.crossborder.entity.*;
import com.crossborder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ComplianceService {

    private final ComplianceRuleRepository complianceRuleRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final AuditService auditService;

    @Value("${compliance.transaction-threshold}")
    private Double transactionThreshold;

    @Value("${compliance.daily-limit}")
    private Double dailyLimit;

    @Value("${compliance.monthly-limit}")
    private Double monthlyLimit;

    private static final List<String> SANCTIONED_ENTITIES = List.of(
        "SANCTION_ENTITY_001", "SANCTION_ENTITY_002"
    );

    public String checkCompliance(PaymentOrder order) {
        StringBuilder violations = new StringBuilder();

        if (order.getSourceAmount() != null && order.getSourceAmount() > transactionThreshold) {
            violations.append("SINGLE_TX_LIMIT;");
        }

        LocalDateTime todayStart = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        double dailyTotal = paymentOrderRepository.sumAmountBySenderAccountSince(order.getSenderAccount(), todayStart);
        if (dailyTotal + order.getSourceAmount() > dailyLimit) {
            violations.append("DAILY_TX_LIMIT;");
        }

        LocalDateTime monthStart = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        double monthlyTotal = paymentOrderRepository.sumAmountBySenderAccountSince(order.getSenderAccount(), monthStart);
        if (monthlyTotal + order.getSourceAmount() > monthlyLimit) {
            violations.append("MONTHLY_TX_LIMIT;");
        }

        if (order.getReceiverName() != null && SANCTIONED_ENTITIES.stream().anyMatch(s -> order.getReceiverName().contains(s))) {
            violations.append("SANCTION_MATCH;");
        }

        if (order.getReceiverCountry() != null && isHighRiskCountry(order.getReceiverCountry())) {
            violations.append("HIGH_RISK_COUNTRY;");
        }

        if (violations.length() > 0) {
            String result = violations.toString();
            auditService.log("COMPLIANCE_SYSTEM", "COMPLIANCE_CHECK", "PaymentOrder", order.getOrderNo(),
                "Compliance violations: " + result);

            if (result.contains("SANCTION_MATCH") || result.contains("HIGH_RISK_COUNTRY")) {
                return "SUSPICIOUS";
            }
            return "REVIEW";
        }

        return "PASS";
    }

    private boolean isHighRiskCountry(String countryCode) {
        return List.of("KP", "IR", "SY", "CU", "VE", "MM").contains(countryCode);
    }

    public List<ComplianceRule> listRules() {
        return complianceRuleRepository.findAll();
    }

    public ComplianceRule updateRule(Long id, boolean enabled) {
        ComplianceRule rule = complianceRuleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Rule not found: " + id));
        rule.setIsEnabled(enabled);
        return complianceRuleRepository.save(rule);
    }

    public List<ComplianceRule> getEnabledRules() {
        return complianceRuleRepository.findByIsEnabledTrue();
    }
}
