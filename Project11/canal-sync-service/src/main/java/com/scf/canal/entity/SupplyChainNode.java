package com.scf.canal.entity;

import lombok.Data;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_supply_chain_node")
public class SupplyChainNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "node_type")
    private String nodeType;

    @Column(name = "node_id")
    private Long nodeId;

    @Column(name = "node_name")
    private String nodeName;

    @Column(name = "parent_node_id")
    private Long parentNodeId;

    @Column(name = "status")
    private String status;

    @Column(name = "business_volume", precision = 15, scale = 2)
    private BigDecimal businessVolume;

    @Column(name = "risk_score", precision = 5, scale = 2)
    private BigDecimal riskScore;

    @Column(name = "last_update_time")
    private LocalDateTime lastUpdateTime;

    @Column(name = "create_time")
    private LocalDateTime createTime;
}
