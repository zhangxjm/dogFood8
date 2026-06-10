package com.community.health.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "patients")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false, unique = true, length = 18)
    private String idCard;

    @Column(length = 20)
    private String phone;

    @Column(length = 10)
    private String gender;

    private Integer age;

    private LocalDate birthday;

    @Column(length = 200)
    private String address;

    @Column(length = 50)
    private String diseaseType;

    @Column(length = 500)
    private String medicalHistory;

    @Column(length = 500)
    private String allergyHistory;

    @Column(name = "primary_doctor_id")
    private Long primaryDoctorId;

    @Column(length = 20)
    private String status;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @Column(name = "update_time")
    private LocalDateTime updateTime;

    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
        updateTime = LocalDateTime.now();
        if (status == null) {
            status = "ACTIVE";
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updateTime = LocalDateTime.now();
    }
}
