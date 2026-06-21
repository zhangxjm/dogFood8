package com.biopharma.rdms.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "experiment_data")
public class ExperimentData {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(name = "experiment_id", nullable = false)
    private Long experimentId;

    @Column(name = "parameter_name", nullable = false, length = 100)
    private String parameterName;

    @Column(name = "parameter_value", length = 500)
    private String parameterValue;

    @Column(name = "unit", length = 20)
    private String unit;

    @Column(name = "recorded_at")
    private LocalDateTime recordedAt;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "remark", length = 500)
    private String remark;
}
