package com.biopharma.rdms.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "data_trace")
public class DataTrace {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(name = "table_name", nullable = false)
    private String tableName;

    @Column(name = "record_id", nullable = false)
    private Long recordId;

    @Column(name = "operation_type", nullable = false)
    private String operationType;

    @Column(name = "operator_id")
    private Long operatorId;

    @CreationTimestamp
    @Column(name = "operation_time", updatable = false)
    private LocalDateTime operationTime;

    @Column(columnDefinition = "TEXT", name = "before_data")
    private String beforeData;

    @Column(columnDefinition = "TEXT", name = "after_data")
    private String afterData;

    @Column(columnDefinition = "TEXT")
    private String remark;
}
