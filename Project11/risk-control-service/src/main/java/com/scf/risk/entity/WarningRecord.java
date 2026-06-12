package com.scf.risk.entity;

import lombok.Data;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_warning_record")
public class WarningRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "warning_no", length = 50)
    private String warningNo;

    @Column(name = "rule_id")
    private Long ruleId;

    @Column(name = "entity_type", length = 20)
    private String entityType;

    @Column(name = "entity_id")
    private Long entityId;

    @Column(name = "entity_name", length = 100)
    private String entityName;

    @Column(name = "warning_level", length = 20)
    private String warningLevel;

    @Column(name = "warning_message", length = 500)
    private String warningMessage;

    @Column(name = "status", length = 20)
    private String status;

    @Column(name = "resolver_id")
    private Long resolverId;

    @Column(name = "resolve_time")
    private LocalDateTime resolveTime;

    @Column(name = "create_time")
    private LocalDateTime createTime;
}
