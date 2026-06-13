package com.scf.core.entity;

import lombok.Data;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.PrePersist;
import javax.persistence.PreUpdate;
import javax.persistence.Table;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_enterprise")
public class Enterprise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "enterprise_name")
    private String enterpriseName;

    @Column(name = "unified_social_code")
    private String unifiedSocialCode;

    @Column(name = "credit_code")
    private String creditCode;

    @Column(name = "legal_person")
    private String legalPerson;

    @Column(name = "contact_phone")
    private String contactPhone;

    private String address;

    @Column(name = "credit_rating")
    private String creditRating;

    @Column(name = "enterprise_type")
    private String enterpriseType;

    private String status;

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
