package com.crossborder.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "transaction_records")
public class TransactionRecord extends BaseEntity {

    @Column(name = "transaction_no", nullable = false, unique = true, length = 64)
    private String transactionNo;

    @Column(name = "order_no", nullable = false, length = 64)
    private String orderNo;

    @Column(name = "transaction_type", nullable = false, length = 32)
    private String transactionType;

    @Column(name = "currency", nullable = false, length = 8)
    private String currency;

    @Column(name = "amount", nullable = false)
    private Double amount;

    @Column(name = "fee")
    private Double fee;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "settlement_status", length = 32)
    private String settlementStatus;

    @Column(name = "settlement_date")
    private String settlementDate;

    @Column(name = "counterparty", length = 128)
    private String counterparty;

    @Column(name = "counterparty_country", length = 8)
    private String counterpartyCountry;

    @Column(name = "is_rolled_back")
    private Boolean isRolledBack = false;

    @Column(name = "rollback_reason", length = 512)
    private String rollbackReason;

    @Column(name = "reference_id", length = 64)
    private String referenceId;
}
