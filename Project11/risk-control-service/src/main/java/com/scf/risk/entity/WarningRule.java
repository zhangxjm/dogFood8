package com.scf.risk.entity;

import lombok.Data;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_warning_rule")
public class WarningRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "rule_name", length = 100)
    private String ruleName;

    @Column(name = "rule_code", length = 50)
    private String ruleCode;

    @Column(name = "rule_type", length = 20)
    private String ruleType;

    @Column(name = "condition_expression", length = 500)
    private String conditionExpression;

    @Column(name = "threshold", precision = 10, scale = 2)
    private BigDecimal threshold;

    @Column(name = "risk_level", length = 20)
    private String riskLevel;

    @Column(name = "enabled")
    private Integer enabled;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @Column(name = "update_time")
    private LocalDateTime updateTime;
}
