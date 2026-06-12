package com.scf.asset.entity;

import lombok.Data;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.PrePersist;
import javax.persistence.PreUpdate;
import javax.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_financing_record")
public class FinancingRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "financing_no")
    private String financingNo;

    @Column(name = "asset_right_id")
    private Long assetRightId;

    @Column(name = "pledge_id")
    private Long pledgeId;

    @Column(name = "applicant_id")
    private Long applicantId;

    @Column(name = "applicant_name")
    private String applicantName;

    @Column(name = "financing_amount")
    private BigDecimal financingAmount;

    @Column(name = "financing_rate")
    private BigDecimal financingRate;

    @Column(name = "financing_period")
    private Integer financingPeriod;

    @Column(name = "financing_status")
    private String financingStatus;

    @Column(name = "disburse_date")
    private LocalDate disburseDate;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "repayment_amount")
    private BigDecimal repaymentAmount;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @Column(name = "update_time")
    private LocalDateTime updateTime;

    @PrePersist
    public void prePersist() {
        createTime = LocalDateTime.now();
        updateTime = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        updateTime = LocalDateTime.now();
    }
}
