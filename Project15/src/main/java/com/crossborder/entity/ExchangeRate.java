package com.crossborder.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "exchange_rates")
public class ExchangeRate extends BaseEntity {

    @Column(name = "base_currency", nullable = false, length = 8)
    private String baseCurrency;

    @Column(name = "target_currency", nullable = false, length = 8)
    private String targetCurrency;

    @Column(name = "rate", nullable = false)
    private Double rate;

    @Column(name = "source", length = 64)
    private String source;

    @Column(name = "effective_time")
    private String effectiveTime;
}
