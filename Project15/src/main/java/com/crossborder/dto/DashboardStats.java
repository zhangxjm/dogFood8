package com.crossborder.dto;

import lombok.Data;

@Data
public class DashboardStats {
    private long totalPayments;
    private long completedPayments;
    private long processingPayments;
    private long flaggedPayments;
    private long rolledBackPayments;
    private long totalTransactions;
    private long totalAlerts;
    private long pendingAlerts;
    private long totalSettlements;
    private long settledAmount;
    private double totalVolume;
}
