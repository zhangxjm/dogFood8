package com.community.health.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "vital_signs")
public class VitalSigns {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "patient_id", nullable = false)
    private Long patientId;

    @Column(name = "record_date")
    private LocalDate recordDate;

    @Column(name = "systolic_pressure")
    private Integer systolicPressure;

    @Column(name = "diastolic_pressure")
    private Integer diastolicPressure;

    @Column(name = "blood_sugar_fasting")
    private Double bloodSugarFasting;

    @Column(name = "blood_sugar_postprandial")
    private Double bloodSugarPostprandial;

    @Column(name = "heart_rate")
    private Integer heartRate;

    private Double weight;

    private Double height;

    private Double bmi;

    @Column(name = "record_source", length = 50)
    private String recordSource;

    @Column(length = 500)
    private String remarks;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
        if (recordDate == null) {
            recordDate = LocalDate.now();
        }
    }
}
