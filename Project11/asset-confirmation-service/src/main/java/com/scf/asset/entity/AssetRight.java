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
@Table(name = "t_asset_right")
public class AssetRight {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "right_no")
    private String rightNo;

    @Column(name = "receivable_id")
    private Long receivableId;

    @Column(name = "enterprise_id")
    private Long enterpriseId;

    @Column(name = "enterprise_name")
    private String enterpriseName;

    @Column(name = "debtor_name")
    private String debtorName;

    private BigDecimal amount;

    @Column(name = "right_type")
    private String rightType;

    private String status;

    @Column(name = "confirmation_date")
    private LocalDate confirmationDate;

    @Column(name = "pledge_date")
    private LocalDate pledgeDate;

    @Column(name = "financing_date")
    private LocalDate financingDate;

    @Column(name = "release_date")
    private LocalDate releaseDate;

    private String description;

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
