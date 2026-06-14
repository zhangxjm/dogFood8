package com.crossborder.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "aml_alerts")
public class AmlAlert extends BaseEntity {

    @Column(name = "alert_no", nullable = false, unique = true, length = 64)
    private String alertNo;

    @Column(name = "transaction_no", nullable = false, length = 64)
    private String transactionNo;

    @Column(name = "order_no", length = 64)
    private String orderNo;

    @Column(name = "alert_type", nullable = false, length = 64)
    private String alertType;

    @Column(name = "risk_score", nullable = false)
    private Double riskScore;

    @Column(name = "rule_name", length = 128)
    private String ruleName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "assigned_to", length = 64)
    private String assignedTo;

    @Column(name = "resolution", columnDefinition = "TEXT")
    private String resolution;

    @Column(name = "auto_action", length = 64)
    private String autoAction;

    @Column(name = "model_version", length = 32)
    private String modelVersion;
}
