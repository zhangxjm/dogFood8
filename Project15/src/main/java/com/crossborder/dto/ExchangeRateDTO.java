package com.crossborder.dto;

import lombok.Data;

@Data
public class ExchangeRateDTO {
    private String baseCurrency;
    private String targetCurrency;
    private Double rate;
    private Double amount;
    private Double convertedAmount;
    private String effectiveTime;
}
