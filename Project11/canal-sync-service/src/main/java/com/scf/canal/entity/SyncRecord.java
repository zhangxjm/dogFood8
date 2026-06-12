package com.scf.canal.entity;

import lombok.Data;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_sync_record")
public class SyncRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "table_name")
    private String tableName;

    @Column(name = "operation_type")
    private String operationType;

    @Column(name = "record_id")
    private Long recordId;

    @Column(name = "before_data", columnDefinition = "TEXT")
    private String beforeData;

    @Column(name = "after_data", columnDefinition = "TEXT")
    private String afterData;

    @Column(name = "sync_status")
    private String syncStatus;

    @Column(name = "error_message")
    private String errorMessage;

    @Column(name = "source_database")
    private String sourceDatabase;

    @Column(name = "source_table")
    private String sourceTable;

    @Column(name = "create_time")
    private LocalDateTime createTime;
}
