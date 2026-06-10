package com.satellite.monitor.command.dto;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class CommandQueryDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long satelliteId;

    private String status;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Integer pageNum = 1;

    private Integer pageSize = 10;
}
