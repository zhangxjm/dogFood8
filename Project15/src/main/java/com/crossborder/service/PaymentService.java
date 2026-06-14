package com.crossborder.service;

import com.crossborder.dto.*;
import com.crossborder.entity.PaymentOrder;
import com.crossborder.entity.TransactionRecord;
import com.crossborder.entity.ExchangeRate;
import com.crossborder.repository.PaymentOrderRepository;
import com.crossborder.repository.TransactionRecordRepository;
import com.crossborder.repository.ExchangeRateRepository;
import com.crossborder.service.AmlDetectionService;
import com.crossborder.service.ComplianceService;
import com.crossborder.service.AuditService;
import com.crossborder.util.EncryptionUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentOrderRepository paymentOrderRepository;
    private final TransactionRecordRepository transactionRecordRepository;
    private final ExchangeRateRepository exchangeRateRepository;
    private final AmlDetectionService amlDetectionService;
    private final ComplianceService complianceService;
    private final AuditService auditService;

    @Transactional
    public PaymentOrder createPayment(PaymentRequest request, String operator) {
        String orderNo = "PAY" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
            + String.format("%03d", (int)(Math.random() * 1000));

        ExchangeRate rate = exchangeRateRepository
            .findByBaseCurrencyAndTargetCurrency(request.getSourceCurrency(), request.getTargetCurrency())
            .orElseThrow(() -> new RuntimeException("Exchange rate not found: " + request.getSourceCurrency() + "->" + request.getTargetCurrency()));

        Double targetAmount = request.getSourceAmount() * rate.getRate();
        Double fee = calculateFee(request.getSourceAmount(), request.getSourceCurrency());
        Double riskScore = amlDetectionService.calculateRiskScore(request, operator);

        PaymentOrder order = new PaymentOrder();
        order.setOrderNo(orderNo);
        order.setSenderAccount(request.getSenderAccount());
        order.setReceiverAccount(request.getReceiverAccount());
        order.setSenderName(request.getSenderName());
        order.setReceiverName(request.getReceiverName());
        order.setSenderCountry(request.getSenderCountry());
        order.setReceiverCountry(request.getReceiverCountry());
        order.setSourceCurrency(request.getSourceCurrency());
        order.setTargetCurrency(request.getTargetCurrency());
        order.setSourceAmount(request.getSourceAmount());
        order.setTargetAmount(Math.round(targetAmount * 100.0) / 100.0);
        order.setExchangeRate(rate.getRate());
        order.setFee(fee);
        order.setPaymentChannel(request.getPaymentChannel());
        order.setDescription(request.getDescription());
        order.setRiskScore(riskScore);
        order.setCreatedBy(operator);

        String complianceResult = complianceService.checkCompliance(order);
        order.setComplianceStatus(complianceResult);

        if ("SUSPICIOUS".equals(complianceResult) || riskScore >= 0.8) {
            order.setStatus("FLAGGED");
            amlDetectionService.createAmlAlert(order, riskScore, "COMPLIANCE_CHECK", "Transaction flagged by compliance check");
        } else if ("REVIEW".equals(complianceResult) || riskScore >= 0.6) {
            order.setStatus("FLAGGED");
        } else {
            order.setStatus("PROCESSING");
        }

        try {
            String payload = buildPayload(order);
            order.setEncryptedPayload(EncryptionUtil.encrypt(payload));
        } catch (Exception e) {
            log.error("Encryption failed for order: {}", orderNo, e);
        }

        PaymentOrder saved = paymentOrderRepository.save(order);

        createTransactionRecord(saved);

        auditService.log(operator, "CREATE_PAYMENT", "PaymentOrder", orderNo,
            "Created payment: " + orderNo + " amount: " + request.getSourceAmount() + request.getSourceCurrency());

        log.info("Payment created: {}, risk: {}, compliance: {}", orderNo, riskScore, complianceResult);
        return saved;
    }

    public List<PaymentOrder> listPayments(String status, String currency) {
        List<PaymentOrder> all = paymentOrderRepository.findAll();
        if (status != null && !status.isEmpty()) {
            all = all.stream().filter(p -> status.equals(p.getStatus())).collect(Collectors.toList());
        }
        if (currency != null && !currency.isEmpty()) {
            all = all.stream().filter(p -> currency.equals(p.getSourceCurrency())).collect(Collectors.toList());
        }
        return all;
    }

    public PaymentOrder getPayment(String orderNo) {
        return paymentOrderRepository.findByOrderNo(orderNo)
            .orElseThrow(() -> new RuntimeException("Payment not found: " + orderNo));
    }

    public String decryptPayload(String orderNo) {
        PaymentOrder order = getPayment(orderNo);
        if (order.getEncryptedPayload() == null) return null;
        try {
            return EncryptionUtil.decrypt(order.getEncryptedPayload());
        } catch (Exception e) {
            log.error("Decryption failed for order: {}", orderNo, e);
            return "DECRYPTION_FAILED";
        }
    }

    @Transactional
    public PaymentOrder completePayment(String orderNo, String operator) {
        PaymentOrder order = getPayment(orderNo);
        order.setStatus("COMPLETED");
        PaymentOrder saved = paymentOrderRepository.save(order);

        auditService.log(operator, "COMPLETE_PAYMENT", "PaymentOrder", orderNo, "Payment completed: " + orderNo);
        return saved;
    }

    @Transactional
    public PaymentOrder cancelPayment(String orderNo, String operator) {
        PaymentOrder order = getPayment(orderNo);
        order.setStatus("CANCELLED");
        PaymentOrder saved = paymentOrderRepository.save(order);

        auditService.log(operator, "CANCEL_PAYMENT", "PaymentOrder", orderNo, "Payment cancelled: " + orderNo);
        return saved;
    }

    private Double calculateFee(Double amount, String currency) {
        double rate = 0.001;
        if ("USD".equals(currency) || "EUR".equals(currency) || "GBP".equals(currency)) {
            rate = 0.0008;
        }
        double fee = amount * rate;
        return Math.max(Math.round(fee * 100.0) / 100.0, 5.0);
    }

    private String buildPayload(PaymentOrder order) {
        return String.format("{\"orderNo\":\"%s\",\"from\":\"%s\",\"to\":\"%s\",\"amount\":%.2f,\"currency\":\"%s\",\"targetAmount\":%.2f,\"targetCurrency\":\"%s\"}",
            order.getOrderNo(), order.getSenderAccount(), order.getReceiverAccount(),
            order.getSourceAmount(), order.getSourceCurrency(),
            order.getTargetAmount(), order.getTargetCurrency());
    }

    private void createTransactionRecord(PaymentOrder order) {
        TransactionRecord txn = new TransactionRecord();
        txn.setTransactionNo("TXN" + order.getOrderNo().substring(3));
        txn.setOrderNo(order.getOrderNo());
        txn.setTransactionType("PAYMENT");
        txn.setCurrency(order.getSourceCurrency());
        txn.setAmount(order.getSourceAmount());
        txn.setFee(order.getFee());
        txn.setStatus(order.getStatus());
        txn.setSettlementStatus("PENDING");
        txn.setCounterparty(order.getReceiverName());
        txn.setCounterpartyCountry(order.getReceiverCountry());
        txn.setIsRolledBack(false);
        transactionRecordRepository.save(txn);
    }

    public long countByStatus(String status) {
        return paymentOrderRepository.countByStatus(status);
    }

    public List<PaymentOrder> getHighRiskPayments(Double minScore) {
        return paymentOrderRepository.findHighRiskPayments(minScore);
    }
}
