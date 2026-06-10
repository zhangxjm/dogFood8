package com.satellite.monitor.command.dto;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class CommandAckDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long commandId;

    private String status;

    private String executeResult;

    private String failReason;

    private LocalDateTime executeTime;

    private LocalDateTime finishTime;
}
