package com.crossborder.config;

import com.crossborder.entity.*;
import com.crossborder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserProfileRepository userProfileRepository;
    private final ComplianceRuleRepository complianceRuleRepository;
    private final ExchangeRateRepository exchangeRateRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final TransactionRecordRepository transactionRecordRepository;
    private final SettlementRecordRepository settlementRecordRepository;
    private final AmlAlertRepository amlAlertRepository;
    private final AuditLogRepository auditLogRepository;

    @Override
    public void run(String... args) {
        log.info("Initializing sample data...");
        initUserProfiles();
        initComplianceRules();
        initExchangeRates();
        initSamplePayments();
        log.info("Sample data initialization completed.");
    }

    private void initUserProfiles() {
        if (userProfileRepository.count() > 0) return;

        List<UserProfile> users = Arrays.asList(
            createUser("admin", "System Administrator", "admin@crossborder.com", "ADMIN", "Asia/Shanghai", "zh_CN"),
            createUser("compliance", "Compliance Officer", "compliance@crossborder.com", "COMPLIANCE_OFFICER", "America/New_York", "en_US"),
            createUser("risk_analyst", "Risk Analyst", "risk@crossborder.com", "RISK_ANALYST", "Europe/London", "en_US"),
            createUser("operator1", "Operator Zhang", "zhang@crossborder.com", "OPERATOR", "Asia/Shanghai", "zh_CN"),
            createUser("viewer1", "Viewer Wang", "wang@crossborder.com", "VIEWER", "Asia/Tokyo", "ja_JP")
        );
        userProfileRepository.saveAll(users);
        log.info("Initialized {} user profiles", users.size());
    }

    private UserProfile createUser(String username, String displayName, String email, String role, String timezone, String locale) {
        UserProfile user = new UserProfile();
        user.setUsername(username);
        user.setDisplayName(displayName);
        user.setEmail(email);
        user.setRole(role);
        user.setTimezone(timezone);
        user.setLocale(locale);
        user.setIsActive(true);
        user.setLastLogin(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        return user;
    }

    private void initComplianceRules() {
        if (complianceRuleRepository.count() > 0) return;

        List<ComplianceRule> rules = Arrays.asList(
            createRule("SINGLE_TX_LIMIT", "Single Transaction Amount Limit", "AMOUNT", "Single transaction exceeds threshold amount", 10000.0, "USD", "HIGH"),
            createRule("DAILY_TX_LIMIT", "Daily Cumulative Transaction Limit", "AMOUNT", "Daily cumulative transactions exceed threshold", 50000.0, "USD", "HIGH"),
            createRule("MONTHLY_TX_LIMIT", "Monthly Cumulative Transaction Limit", "AMOUNT", "Monthly cumulative transactions exceed threshold", 200000.0, "USD", "CRITICAL"),
            createRule("HIGH_RISK_COUNTRY", "High Risk Country Transaction", "GEOGRAPHIC", "Transaction involves high risk country", null, null, "CRITICAL"),
            createRule("RAPID_TX_SEQUENCE", "Rapid Transaction Sequence", "BEHAVIORAL", "Multiple rapid transactions in short time", null, null, "MEDIUM"),
            createRule("STRUCTURING_DETECTION", "Structuring Detection", "BEHAVIORAL", "Possible structuring to avoid reporting threshold", null, null, "CRITICAL"),
            createRule("UNUSUAL_PATTERN", "Unusual Transaction Pattern", "BEHAVIORAL", "Transaction pattern deviates from normal behavior", null, null, "MEDIUM"),
            createRule("SANCTION_SCREENING", "Sanction List Screening", "COMPLIANCE", "Counterparty matches sanction list", null, null, "CRITICAL")
        );
        complianceRuleRepository.saveAll(rules);
        log.info("Initialized {} compliance rules", rules.size());
    }

    private ComplianceRule createRule(String code, String name, String type, String desc, Double threshold, String currency, String severity) {
        ComplianceRule rule = new ComplianceRule();
        rule.setRuleCode(code);
        rule.setRuleName(name);
        rule.setRuleType(type);
        rule.setDescription(desc);
        rule.setThresholdValue(threshold);
        rule.setCurrency(currency);
        rule.setIsEnabled(true);
        rule.setSeverity(severity);
        return rule;
    }

    private void initExchangeRates() {
        if (exchangeRateRepository.count() > 0) return;

        List<ExchangeRate> rates = Arrays.asList(
            createRate("USD", "CNY", 7.2450, "INIT"),
            createRate("USD", "EUR", 0.9215, "INIT"),
            createRate("USD", "GBP", 0.7920, "INIT"),
            createRate("USD", "JPY", 157.35, "INIT"),
            createRate("USD", "HKD", 7.8210, "INIT"),
            createRate("USD", "SGD", 1.3450, "INIT"),
            createRate("USD", "AUD", 1.5320, "INIT"),
            createRate("USD", "CAD", 1.3650, "INIT"),
            createRate("USD", "CHF", 0.8830, "INIT"),
            createRate("USD", "KRW", 1365.50, "INIT"),
            createRate("EUR", "CNY", 7.8620, "INIT"),
            createRate("GBP", "CNY", 9.1460, "INIT"),
            createRate("CNY", "JPY", 21.7150, "INIT")
        );
        exchangeRateRepository.saveAll(rates);
        log.info("Initialized {} exchange rates", rates.size());
    }

    private ExchangeRate createRate(String base, String target, Double rate, String source) {
        ExchangeRate er = new ExchangeRate();
        er.setBaseCurrency(base);
        er.setTargetCurrency(target);
        er.setRate(rate);
        er.setSource(source);
        er.setEffectiveTime(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        return er;
    }

    private void initSamplePayments() {
        if (paymentOrderRepository.count() > 0) return;

        String now = LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);

        List<PaymentOrder> orders = Arrays.asList(
            createPayment("PAY20240101001", "ACC-CN-001", "ACC-US-002", "Zhang Wei", "John Smith", "CN", "US", "CNY", "USD", 50000.0, 6901.24, 7.2450, 50.0, "COMPLETED", "SWIFT", "Payment for goods", 0.15, "PASS", null, "admin"),
            createPayment("PAY20240101002", "ACC-US-002", "ACC-GB-003", "John Smith", "James Brown", "US", "GB", "USD", "GBP", 15000.0, 11880.0, 0.7920, 25.0, "COMPLETED", "SWIFT", "Service fee", 0.12, "PASS", null, "operator1"),
            createPayment("PAY20240101003", "ACC-JP-004", "ACC-CN-001", "Tanaka Yuki", "Zhang Wei", "JP", "CN", "JPY", "CNY", 2000000.0, 96647.0, 0.04832, 2000.0, "COMPLETED", "SWIFT", "Investment return", 0.65, "REVIEW", null, "operator1"),
            createPayment("PAY20240101004", "ACC-CN-005", "ACC-KR-006", "Li Ming", "Kim Soo", "CN", "KR", "CNY", "KRW", 800000.0, 150585280.0, 188.2316, 800.0, "FLAGGED", "SWIFT", "Large transfer", 0.85, "SUSPICIOUS", null, "admin"),
            createPayment("PAY20240101005", "ACC-HK-007", "ACC-SG-008", "Chan Tai", "Lim Ah", "HK", "SG", "HKD", "SGD", 500000.0, 85760.0, 0.17152, 500.0, "COMPLETED", "SWIFT", "Trade settlement", 0.22, "PASS", null, "operator1"),
            createPayment("PAY20240101006", "ACC-US-009", "ACC-CH-010", "Alice Cooper", "Hans Mueller", "US", "CH", "USD", "CHF", 250000.0, 220750.0, 0.8830, 250.0, "PROCESSING", "SEPA", "Equipment purchase", 0.30, "PASS", null, "operator1"),
            createPayment("PAY20240101007", "ACC-GB-003", "ACC-AU-011", "James Brown", "Bruce Walker", "GB", "AU", "GBP", "AUD", 30000.0, 58047.0, 1.9349, 45.0, "COMPLETED", "SWIFT", "Personal transfer", 0.08, "PASS", null, "operator1"),
            createPayment("PAY20240101008", "ACC-CN-001", "ACC-US-002", "Zhang Wei", "John Smith", "CN", "US", "CNY", "USD", 4800.0, 662.53, 7.2450, 15.0, "ROLLED_BACK", "SWIFT", "Refund transaction", 0.10, "PASS", "PAY20240101001", "admin"),
            createPayment("PAY20240101009", "ACC-EU-012", "ACC-CN-005", "Pierre Duval", "Li Ming", "FR", "CN", "EUR", "CNY", 120000.0, 943440.0, 7.8620, 120.0, "COMPLETED", "SEPA", "Consulting fee", 0.18, "PASS", null, "operator1"),
            createPayment("PAY20240101010", "ACC-CN-013", "ACC-US-014", "Wang Fang", "Bob Wilson", "CN", "US", "CNY", "USD", 49900.0, 6888.20, 7.2450, 49.9, "FLAGGED", "SWIFT", "Suspicious amount just below threshold", 0.92, "SUSPICIOUS", null, "admin")
        );
        paymentOrderRepository.saveAll(orders);

        List<TransactionRecord> txns = Arrays.asList(
            createTransaction("TXN20240101001", "PAY20240101001", "PAYMENT", "CNY", 50000.0, 50.0, "COMPLETED", "SETTLED", now, "John Smith", "US", false, null),
            createTransaction("TXN20240101002", "PAY20240101002", "PAYMENT", "USD", 15000.0, 25.0, "COMPLETED", "SETTLED", now, "James Brown", "GB", false, null),
            createTransaction("TXN20240101003", "PAY20240101003", "PAYMENT", "JPY", 2000000.0, 2000.0, "COMPLETED", "SETTLED", now, "Zhang Wei", "CN", false, null),
            createTransaction("TXN20240101004", "PAY20240101004", "PAYMENT", "CNY", 800000.0, 800.0, "FLAGGED", "PENDING", null, "Kim Soo", "KR", false, null),
            createTransaction("TXN20240101005", "PAY20240101005", "PAYMENT", "HKD", 500000.0, 500.0, "COMPLETED", "SETTLED", now, "Lim Ah", "SG", false, null),
            createTransaction("TXN20240101006", "PAY20240101006", "PAYMENT", "USD", 250000.0, 250.0, "PROCESSING", "PENDING", null, "Hans Mueller", "CH", false, null),
            createTransaction("TXN20240101008", "PAY20240101008", "ROLLBACK", "CNY", 4800.0, 0.0, "ROLLED_BACK", "REVERSED", now, "John Smith", "US", true, "Customer refund request")
        );
        transactionRecordRepository.saveAll(txns);

        List<AmlAlert> alerts = Arrays.asList(
            createAmlAlert("AML20240101001", "TXN20240101004", "PAY20240101004", "STRUCTURING", 0.85, "STRUCTURING_DETECTION", "Amount structured to avoid reporting threshold", "AUTO_BLOCKED", "aml_system", "Transaction automatically blocked", "BLOCK", "v2.1"),
            createAmlAlert("AML20240101002", "TXN20240101004", "PAY20240101004", "HIGH_RISK_COUNTRY", 0.72, "HIGH_RISK_COUNTRY", "Transaction involves high-risk jurisdiction", "AUTO_FLAGGED", "aml_system", "Flagged for review", "FLAG", "v2.1"),
            createAmlAlert("AML20240101003", "TXN20240101004", "PAY20240101010", "STRUCTURING", 0.92, "STRUCTURING_DETECTION", "Multiple transactions just below threshold detected", "PENDING_REVIEW", "risk_analyst", null, "FLAG", "v2.1")
        );
        amlAlertRepository.saveAll(alerts);

        List<SettlementRecord> settlements = Arrays.asList(
            createSettlement("STL20240101001", "PAY20240101001", "CROSS_BORDER", "USD", 6901.24, "SETTLED", "SWIFT", "Bank of China", "BKCHCNBJ", now, "Standard SWIFT settlement"),
            createSettlement("STL20240101002", "PAY20240101002", "CROSS_BORDER", "GBP", 11880.0, "SETTLED", "SWIFT", "Barclays", "BARCGB22", now, "SWIFT settlement"),
            createSettlement("STL20240101003", "PAY20240101003", "CROSS_BORDER", "CNY", 96647.0, "SETTLED", "SWIFT", "MUFG Bank", "BOTKJPJT", now, "JPY to CNY settlement"),
            createSettlement("STL20240101005", "PAY20240101005", "CROSS_BORDER", "SGD", 85760.0, "SETTLED", "SWIFT", "DBS Bank", "DBSSSGSG", now, "HKD to SGD settlement")
        );
        settlementRecordRepository.saveAll(settlements);

        log.info("Initialized {} payment orders, {} transactions, {} AML alerts, {} settlements",
            orders.size(), txns.size(), alerts.size(), settlements.size());
    }

    private PaymentOrder createPayment(String orderNo, String senderAcc, String receiverAcc, String senderName, String receiverName, String senderCountry, String receiverCountry, String srcCurrency, String tgtCurrency, Double srcAmount, Double tgtAmount, Double rate, Double fee, String status, String channel, String desc, Double riskScore, String complianceStatus, String rollbackRefId, String createdBy) {
        PaymentOrder p = new PaymentOrder();
        p.setOrderNo(orderNo);
        p.setSenderAccount(senderAcc);
        p.setReceiverAccount(receiverAcc);
        p.setSenderName(senderName);
        p.setReceiverName(receiverName);
        p.setSenderCountry(senderCountry);
        p.setReceiverCountry(receiverCountry);
        p.setSourceCurrency(srcCurrency);
        p.setTargetCurrency(tgtCurrency);
        p.setSourceAmount(srcAmount);
        p.setTargetAmount(tgtAmount);
        p.setExchangeRate(rate);
        p.setFee(fee);
        p.setStatus(status);
        p.setPaymentChannel(channel);
        p.setDescription(desc);
        p.setRiskScore(riskScore);
        p.setComplianceStatus(complianceStatus);
        p.setRollbackRefId(rollbackRefId);
        p.setCreatedBy(createdBy);
        return p;
    }

    private TransactionRecord createTransaction(String txnNo, String orderNo, String type, String currency, Double amount, Double fee, String status, String settlementStatus, String settlementDate, String counterparty, String counterpartyCountry, Boolean isRolledBack, String rollbackReason) {
        TransactionRecord t = new TransactionRecord();
        t.setTransactionNo(txnNo);
        t.setOrderNo(orderNo);
        t.setTransactionType(type);
        t.setCurrency(currency);
        t.setAmount(amount);
        t.setFee(fee);
        t.setStatus(status);
        t.setSettlementStatus(settlementStatus);
        t.setSettlementDate(settlementDate);
        t.setCounterparty(counterparty);
        t.setCounterpartyCountry(counterpartyCountry);
        t.setIsRolledBack(isRolledBack);
        t.setRollbackReason(rollbackReason);
        return t;
    }

    private AmlAlert createAmlAlert(String alertNo, String txnNo, String orderNo, String alertType, Double riskScore, String ruleName, String description, String status, String assignedTo, String resolution, String autoAction, String modelVersion) {
        AmlAlert a = new AmlAlert();
        a.setAlertNo(alertNo);
        a.setTransactionNo(txnNo);
        a.setOrderNo(orderNo);
        a.setAlertType(alertType);
        a.setRiskScore(riskScore);
        a.setRuleName(ruleName);
        a.setDescription(description);
        a.setStatus(status);
        a.setAssignedTo(assignedTo);
        a.setResolution(resolution);
        a.setAutoAction(autoAction);
        a.setModelVersion(modelVersion);
        return a;
    }

    private SettlementRecord createSettlement(String settlementNo, String orderNo, String type, String currency, Double amount, String status, String channel, String bank, String swiftCode, String settlementTime, String remark) {
        SettlementRecord s = new SettlementRecord();
        s.setSettlementNo(settlementNo);
        s.setOrderNo(orderNo);
        s.setSettlementType(type);
        s.setCurrency(currency);
        s.setAmount(amount);
        s.setStatus(status);
        s.setChannel(channel);
        s.setCounterpartyBank(bank);
        s.setSwiftCode(swiftCode);
        s.setSettlementTime(settlementTime);
        s.setRemark(remark);
        return s;
    }
}
