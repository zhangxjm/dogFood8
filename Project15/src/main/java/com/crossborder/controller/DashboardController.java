package com.crossborder.controller;

import com.crossborder.dto.DashboardStats;
import com.crossborder.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final PaymentOrderRepository paymentOrderRepository;
    private final TransactionRecordRepository transactionRecordRepository;
    private final AmlAlertRepository amlAlertRepository;
    private final SettlementRecordRepository settlementRecordRepository;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getStats() {
        DashboardStats stats = new DashboardStats();
        stats.setTotalPayments(paymentOrderRepository.count());
        stats.setCompletedPayments(paymentOrderRepository.countByStatus("COMPLETED"));
        stats.setProcessingPayments(paymentOrderRepository.countByStatus("PROCESSING"));
        stats.setFlaggedPayments(paymentOrderRepository.countByStatus("FLAGGED"));
        stats.setRolledBackPayments(paymentOrderRepository.countByStatus("ROLLED_BACK"));
        stats.setTotalTransactions(transactionRecordRepository.count());
        stats.setTotalAlerts(amlAlertRepository.count());
        stats.setPendingAlerts(amlAlertRepository.countByStatus("PENDING_REVIEW") + amlAlertRepository.countByStatus("AUTO_FLAGGED"));
        stats.setTotalSettlements(settlementRecordRepository.count());
        long settledCount = settlementRecordRepository.findByStatus("SETTLED").size();
        stats.setSettledAmount(settledCount);
        return ResponseEntity.ok(stats);
    }
}
