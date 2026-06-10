package com.satellite.monitor.common.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class TelemetryDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "卫星ID不能为空")
    private Long satelliteId;

    @NotBlank(message = "数据来源不能为空")
    private String dataSource;

    private Double batteryVoltage;

    private Double batteryCurrent;

    private Double temperature;

    private Double solarPanelVoltage;

    private Double solarPanelCurrent;

    private String rawData;

    private LocalDateTime collectTime;
}
