package com.scf.distributor.entity;

import lombok.Data;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_financing_application")
public class FinancingApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "application_no", nullable = false, length = 50)
    private String applicationNo;

    @Column(name = "distributor_id", nullable = false)
    private Long distributorId;

    @Column(name = "receivable_id")
    private Long receivableId;

    @Column(name = "financing_amount", precision = 14, scale = 2)
    private BigDecimal financingAmount;

    @Column(name = "financing_rate", precision = 6, scale = 4)
    private BigDecimal financingRate;

    @Column(name = "financing_period")
    private Integer financingPeriod;

    @Column(name = "purpose", length = 200)
    private String purpose;

    @Column(name = "status", length = 20)
    private String status;

    @Column(name = "risk_score", precision = 5, scale = 2)
    private BigDecimal riskScore;

    @Column(name = "reviewer_id")
    private Long reviewerId;

    @Column(name = "review_time")
    private LocalDateTime reviewTime;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @Column(name = "update_time")
    private LocalDateTime updateTime;
}
