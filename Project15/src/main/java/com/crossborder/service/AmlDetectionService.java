package com.crossborder.service;

import com.crossborder.dto.PaymentRequest;
import com.crossborder.entity.*;
import com.crossborder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class AmlDetectionService {

    private final AmlAlertRepository amlAlertRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final TransactionRecordRepository transactionRecordRepository;
    private final ComplianceRuleRepository complianceRuleRepository;
    private final AuditService auditService;

    @Value("${compliance.suspicious-score-threshold}")
    private Double suspiciousScoreThreshold;

    private static final List<String> HIGH_RISK_COUNTRIES = Arrays.asList(
        "KP", "IR", "SY", "CU", "VE", "MM", "BY", "ZW"
    );

    private static final List<String> MEDIUM_RISK_COUNTRIES = Arrays.asList(
        "RU", "UA", "NG", "PK", "BD", "PH"
    );

    public Double calculateRiskScore(PaymentRequest request, String operator) {
        double score = 0.0;

        score += evaluateAmountRisk(request.getSourceAmount(), request.getSourceCurrency());
        score += evaluateGeographicRisk(request.getSenderCountry(), request.getReceiverCountry());
        score += evaluateVelocityRisk(request.getSenderAccount());
        score += evaluateStructuringRisk(request.getSourceAmount(), request.getSenderAccount());
        score += evaluatePatternRisk(request);

        score = Math.min(score, 1.0);

        log.info("AML risk score for {} -> {}: {}", request.getSenderAccount(), request.getReceiverAccount(), score);
        return Math.round(score * 100.0) / 100.0;
    }

    private double evaluateAmountRisk(Double amount, String currency) {
        double usdAmount = convertToUsd(amount, currency);
        if (usdAmount >= 100000) return 0.35;
        if (usdAmount >= 50000) return 0.25;
        if (usdAmount >= 10000) return 0.15;
        if (usdAmount >= 5000) return 0.05;
        return 0.0;
    }

    private double evaluateGeographicRisk(String senderCountry, String receiverCountry) {
        double risk = 0.0;
        if (senderCountry != null && HIGH_RISK_COUNTRIES.contains(senderCountry)) risk += 0.4;
        else if (senderCountry != null && MEDIUM_RISK_COUNTRIES.contains(senderCountry)) risk += 0.2;
        if (receiverCountry != null && HIGH_RISK_COUNTRIES.contains(receiverCountry)) risk += 0.4;
        else if (receiverCountry != null && MEDIUM_RISK_COUNTRIES.contains(receiverCountry)) risk += 0.2;
        if (senderCountry != null && receiverCountry != null && !senderCountry.equals(receiverCountry)) risk += 0.05;
        return Math.min(risk, 0.6);
    }

    private double evaluateVelocityRisk(String account) {
        if (account == null) return 0.0;
        LocalDateTime since = LocalDateTime.now().minusHours(24);
        long recentCount = paymentOrderRepository.countBySenderAccountSince(account, since);
        if (recentCount >= 10) return 0.3;
        if (recentCount >= 5) return 0.2;
        if (recentCount >= 3) return 0.1;
        return 0.0;
    }

    private double evaluateStructuringRisk(Double amount, String account) {
        if (account == null) return 0.0;
        double usdAmount = convertToUsd(amount, "USD");
        if (usdAmount >= 9000 && usdAmount <= 10000) return 0.25;
        if (usdAmount >= 9500 && usdAmount <= 10000) return 0.35;

        LocalDateTime since = LocalDateTime.now().minusHours(48);
        double dailyTotal = paymentOrderRepository.sumAmountBySenderAccountSince(account, since);
        double dailyUsd = convertToUsd(dailyTotal, "USD");
        if (dailyUsd >= 45000 && dailyUsd <= 50000) return 0.3;

        return 0.0;
    }

    private double evaluatePatternRisk(PaymentRequest request) {
        double risk = 0.0;
        if (request.getSourceAmount() != null) {
            double usd = convertToUsd(request.getSourceAmount(), request.getSourceCurrency());
            if (usd > 0 && usd == Math.floor(usd) && usd >= 10000) risk += 0.1;
        }
        return risk;
    }

    public AmlAlert createAmlAlert(PaymentOrder order, Double riskScore, String alertType, String description) {
        String alertNo = "AML" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
            + String.format("%03d", (int)(Math.random() * 1000));

        AmlAlert alert = new AmlAlert();
        alert.setAlertNo(alertNo);
        alert.setTransactionNo("TXN" + order.getOrderNo().substring(3));
        alert.setOrderNo(order.getOrderNo());
        alert.setAlertType(alertType);
        alert.setRiskScore(riskScore);
        alert.setRuleName(alertType);
        alert.setDescription(description);
        alert.setModelVersion("v2.1");

        if (riskScore >= 0.8) {
            alert.setStatus("AUTO_BLOCKED");
            alert.setAutoAction("BLOCK");
        } else if (riskScore >= 0.6) {
            alert.setStatus("AUTO_FLAGGED");
            alert.setAutoAction("FLAG");
        } else {
            alert.setStatus("PENDING_REVIEW");
            alert.setAutoAction("NONE");
        }

        AmlAlert saved = amlAlertRepository.save(alert);

        auditService.log("AML_SYSTEM", "CREATE_ALERT", "AmlAlert", alertNo,
            "AML alert created: " + alertNo + " type: " + alertType + " risk: " + riskScore);

        return saved;
    }

    public List<AmlAlert> listAlerts(String status) {
        if (status != null && !status.isEmpty()) {
            return amlAlertRepository.findByStatus(status);
        }
        return amlAlertRepository.findAll();
    }

    public AmlAlert resolveAlert(String alertNo, String resolution, String operator) {
        AmlAlert alert = amlAlertRepository.findByAlertNo(alertNo)
            .orElseThrow(() -> new RuntimeException("Alert not found: " + alertNo));
        alert.setStatus("RESOLVED");
        alert.setResolution(resolution);
        alert.setAssignedTo(operator);
        AmlAlert saved = amlAlertRepository.save(alert);

        auditService.log(operator, "RESOLVE_ALERT", "AmlAlert", alertNo,
            "Alert resolved: " + alertNo + " resolution: " + resolution);
        return saved;
    }

    public long countByStatus(String status) {
        return amlAlertRepository.countByStatus(status);
    }

    public List<AmlAlert> getHighRiskAlerts(Double minScore) {
        return amlAlertRepository.findHighRiskAlerts(minScore);
    }

    private double convertToUsd(Double amount, String currency) {
        if ("USD".equals(currency)) return amount;
        Map<String, Double> approxRates = Map.of(
            "CNY", 0.138, "EUR", 1.085, "GBP", 1.263, "JPY", 0.00636,
            "HKD", 0.128, "SGD", 0.743, "AUD", 0.653, "CAD", 0.733,
            "CHF", 1.132, "KRW", 0.000732
        );
        Double rate = approxRates.getOrDefault(currency, 1.0);
        return amount * rate;
    }
}
