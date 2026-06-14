package com.crossborder.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "compliance_rules")
public class ComplianceRule extends BaseEntity {

    @Column(name = "rule_code", nullable = false, unique = true, length = 64)
    private String ruleCode;

    @Column(name = "rule_name", nullable = false, length = 128)
    private String ruleName;

    @Column(name = "rule_type", nullable = false, length = 32)
    private String ruleType;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "threshold_value")
    private Double thresholdValue;

    @Column(name = "currency", length = 8)
    private String currency;

    @Column(name = "is_enabled")
    private Boolean isEnabled = true;

    @Column(name = "severity", length = 16)
    private String severity;
}
