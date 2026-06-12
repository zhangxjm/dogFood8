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
@Table(name = "t_pledge_record")
public class PledgeRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pledge_no")
    private String pledgeNo;

    @Column(name = "asset_right_id")
    private Long assetRightId;

    @Column(name = "pledgor_name")
    private String pledgorName;

    @Column(name = "pledgee_name")
    private String pledgeeName;

    @Column(name = "pledge_amount")
    private BigDecimal pledgeAmount;

    @Column(name = "pledge_status")
    private String pledgeStatus;

    @Column(name = "pledge_contract_no")
    private String pledgeContractNo;

    @Column(name = "pledge_date")
    private LocalDate pledgeDate;

    @Column(name = "release_date")
    private LocalDate releaseDate;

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
