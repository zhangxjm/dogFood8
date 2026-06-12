package com.scf.risk.entity;

import lombok.Data;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_collection_record")
public class CollectionRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "collection_no", length = 50)
    private String collectionNo;

    @Column(name = "application_id")
    private Long applicationId;

    @Column(name = "debtor_name", length = 100)
    private String debtorName;

    @Column(name = "debtor_phone", length = 20)
    private String debtorPhone;

    @Column(name = "collection_type", length = 20)
    private String collectionType;

    @Column(name = "collection_status", length = 20)
    private String collectionStatus;

    @Column(name = "collector_id")
    private Long collectorId;

    @Column(name = "collector_name", length = 100)
    private String collectorName;

    @Column(name = "collection_result", length = 500)
    private String collectionResult;

    @Column(name = "collection_time")
    private LocalDateTime collectionTime;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @Column(name = "update_time")
    private LocalDateTime updateTime;
}
