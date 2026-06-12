package com.scf.canal.entity;

import lombok.Data;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_data_monitor")
public class DataMonitor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "monitor_type")
    private String monitorType;

    @Column(name = "source_service")
    private String sourceService;

    @Column(name = "record_count")
    private Long recordCount;

    @Column(name = "last_sync_time")
    private LocalDateTime lastSyncTime;

    @Column(name = "status")
    private String status;

    @Column(name = "monitor_message")
    private String monitorMessage;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @Column(name = "update_time")
    private LocalDateTime updateTime;
}
