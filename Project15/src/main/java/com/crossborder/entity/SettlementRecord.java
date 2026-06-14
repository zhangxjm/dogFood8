package com.crossborder.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "settlement_records")
public class SettlementRecord extends BaseEntity {

    @Column(name = "settlement_no", nullable = false, unique = true, length = 64)
    private String settlementNo;

    @Column(name = "order_no", nullable = false, length = 64)
    private String orderNo;

    @Column(name = "settlement_type", nullable = false, length = 32)
    private String settlementType;

    @Column(name = "currency", nullable = false, length = 8)
    private String currency;

    @Column(name = "amount", nullable = false)
    private Double amount;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "channel", length = 64)
    private String channel;

    @Column(name = "counterparty_bank", length = 128)
    private String counterpartyBank;

    @Column(name = "swift_code", length = 16)
    private String swiftCode;

    @Column(name = "settlement_time")
    private String settlementTime;

    @Column(name = "remark", length = 512)
    private String remark;
}
