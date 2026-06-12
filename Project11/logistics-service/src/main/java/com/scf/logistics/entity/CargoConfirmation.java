package com.scf.logistics.entity;

import lombok.Data;
import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_cargo_confirmation")
public class CargoConfirmation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String confirmationNo;

    private Long shipmentId;

    private Long orderId;

    private String cargoName;

    private Integer cargoQuantity;

    private BigDecimal cargoValue;

    private String confirmationStatus;

    private String confirmerName;

    private LocalDateTime confirmTime;

    @Column(columnDefinition = "TEXT")
    private String photos;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
