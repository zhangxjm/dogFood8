package com.crossborder.service;

import com.crossborder.entity.*;
import com.crossborder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRecordRepository transactionRecordRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final SettlementRecordRepository settlementRecordRepository;
    private final AuditService auditService;

    public List<TransactionRecord> listTransactions(String status) {
        if (status != null && !status.isEmpty()) {
            return transactionRecordRepository.findByStatus(status);
        }
        return transactionRecordRepository.findAll();
    }

    public TransactionRecord getTransaction(String transactionNo) {
        return transactionRecordRepository.findByTransactionNo(transactionNo)
            .orElseThrow(() -> new RuntimeException("Transaction not found: " + transactionNo));
    }

    @Transactional
    public TransactionRecord rollbackTransaction(String transactionNo, String reason, String operator) {
        TransactionRecord txn = getTransaction(transactionNo);

        if (txn.getIsRolledBack()) {
            throw new RuntimeException("Transaction already rolled back: " + transactionNo);
        }

        txn.setIsRolledBack(true);
        txn.setRollbackReason(reason);
        txn.setStatus("ROLLED_BACK");
        TransactionRecord saved = transactionRecordRepository.save(txn);

        PaymentOrder order = paymentOrderRepository.findByOrderNo(txn.getOrderNo()).orElse(null);
        if (order != null) {
            order.setStatus("ROLLED_BACK");
            order.setRollbackRefId(txn.getTransactionNo());
            paymentOrderRepository.save(order);
        }

        SettlementRecord settlement = settlementRecordRepository.findByOrderNo(txn.getOrderNo()).stream()
            .filter(s -> "SETTLED".equals(s.getStatus())).findFirst().orElse(null);
        if (settlement != null) {
            settlement.setStatus("REVERSED");
            settlementRecordRepository.save(settlement);
        }

        auditService.log(operator, "ROLLBACK_TRANSACTION", "TransactionRecord", transactionNo,
            "Transaction rolled back: " + transactionNo + " reason: " + reason);

        return saved;
    }

    public List<TransactionRecord> getRolledBackTransactions() {
        return transactionRecordRepository.findByIsRolledBackTrue();
    }
}
