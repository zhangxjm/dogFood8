package com.scf.logistics.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_shipment")
public class Shipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String shipmentNo;

    private Long orderId;

    private Long logisticsId;

    private String senderName;

    private String receiverName;

    private String originAddress;

    private String destAddress;

    private String status;

    private LocalDateTime shipTime;

    private LocalDateTime deliverTime;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
