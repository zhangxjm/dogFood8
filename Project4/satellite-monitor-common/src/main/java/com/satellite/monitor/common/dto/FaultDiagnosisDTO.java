package com.satellite.monitor.common.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class FaultDiagnosisDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "卫星ID不能为空")
    private Long satelliteId;

    @NotBlank(message = "故障编码不能为空")
    private String faultCode;

    private String faultName;

    private String faultLevel;

    private String faultDescription;

    private String faultSource;

    private String diagnosisResult;

    private String suggestion;

    private Double confidence;

    private LocalDateTime alertTime;
}
