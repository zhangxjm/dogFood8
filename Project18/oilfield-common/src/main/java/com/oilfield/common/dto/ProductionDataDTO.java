package com.oilfield.common.dto;

import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class ProductionDataDTO implements Serializable {
    private Long wellId;
    private String wellNo;
    private Double pressure;
    private Double flow;
    private Double temperature;
    private Double dailyProduction;
    private LocalDateTime collectTime;
}
