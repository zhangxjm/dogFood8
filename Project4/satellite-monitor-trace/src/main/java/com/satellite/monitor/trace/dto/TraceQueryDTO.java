package com.satellite.monitor.trace.dto;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class TraceQueryDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long satelliteId;

    private String stationCode;

    private LocalDateTime startTime;

    private LocalDateTime endTime;
}
