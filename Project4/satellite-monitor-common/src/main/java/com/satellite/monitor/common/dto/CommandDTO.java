package com.satellite.monitor.common.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.io.Serializable;

@Data
public class CommandDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "卫星ID不能为空")
    private Long satelliteId;

    @NotBlank(message = "指令编码不能为空")
    private String commandCode;

    private String commandName;

    private String commandType;

    private String commandParams;

    private String sender;

    private String priority;
}
