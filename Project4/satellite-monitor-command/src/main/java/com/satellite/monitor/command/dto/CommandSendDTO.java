package com.satellite.monitor.command.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.io.Serializable;

@Data
public class CommandSendDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "卫星ID不能为空")
    private Long satelliteId;

    @NotBlank(message = "指令编码不能为空")
    private String commandCode;

    private String commandName;

    private String commandType;

    private String commandParams;

    @NotBlank(message = "操作员ID不能为空")
    private String operatorId;

    @NotBlank(message = "签名不能为空")
    private String signature;

    private String sender;
}
