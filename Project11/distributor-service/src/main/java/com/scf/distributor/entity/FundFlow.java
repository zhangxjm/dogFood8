package com.scf.distributor.entity;

import lombok.Data;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_fund_flow")
public class FundFlow {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "flow_no", nullable = false, length = 50)
    private String flowNo;

    @Column(name = "application_id", nullable = false)
    private Long applicationId;

    @Column(name = "from_account", length = 50)
    private String fromAccount;

    @Column(name = "to_account", length = 50)
    private String toAccount;

    @Column(name = "amount", precision = 14, scale = 2)
    private BigDecimal amount;

    @Column(name = "flow_type", length = 20)
    private String flowType;

    @Column(name = "description", length = 200)
    private String description;

    @Column(name = "create_time")
    private LocalDateTime createTime;
}
