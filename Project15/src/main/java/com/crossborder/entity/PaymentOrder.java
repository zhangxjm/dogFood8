package com.crossborder.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "payment_orders")
public class PaymentOrder extends BaseEntity {

    @Column(name = "order_no", nullable = false, unique = true, length = 64)
    private String orderNo;

    @Column(name = "sender_account", nullable = false, length = 128)
    private String senderAccount;

    @Column(name = "receiver_account", nullable = false, length = 128)
    private String receiverAccount;

    @Column(name = "sender_name", length = 128)
    private String senderName;

    @Column(name = "receiver_name", length = 128)
    private String receiverName;

    @Column(name = "sender_country", length = 8)
    private String senderCountry;

    @Column(name = "receiver_country", length = 8)
    private String receiverCountry;

    @Column(name = "source_currency", nullable = false, length = 8)
    private String sourceCurrency;

    @Column(name = "target_currency", nullable = false, length = 8)
    private String targetCurrency;

    @Column(name = "source_amount", nullable = false)
    private Double sourceAmount;

    @Column(name = "target_amount")
    private Double targetAmount;

    @Column(name = "exchange_rate")
    private Double exchangeRate;

    @Column(name = "fee")
    private Double fee;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "payment_channel", length = 64)
    private String paymentChannel;

    @Column(name = "encrypted_payload", columnDefinition = "TEXT")
    private String encryptedPayload;

    @Column(name = "description", length = 512)
    private String description;

    @Column(name = "risk_score")
    private Double riskScore;

    @Column(name = "compliance_status", length = 32)
    private String complianceStatus;

    @Column(name = "rollback_ref_id", length = 64)
    private String rollbackRefId;

    @Column(name = "created_by", length = 64)
    private String createdBy;
}
