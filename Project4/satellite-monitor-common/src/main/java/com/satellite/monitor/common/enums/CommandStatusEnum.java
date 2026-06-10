package com.satellite.monitor.common.enums;

import lombok.Getter;

@Getter
public enum CommandStatusEnum {

    PENDING(0, "待发送", "指令已创建，等待发送"),
    SENT(1, "已发送", "指令已发送至卫星"),
    EXECUTING(2, "执行中", "卫星正在执行指令"),
    SUCCESS(3, "执行成功", "指令执行成功"),
    FAILED(4, "执行失败", "指令执行失败"),
    TIMEOUT(5, "执行超时", "指令执行超时"),
    CANCELLED(6, "已取消", "指令已被取消");

    private final Integer code;

    private final String name;

    private final String description;

    CommandStatusEnum(Integer code, String name, String description) {
        this.code = code;
        this.name = name;
        this.description = description;
    }

    public static CommandStatusEnum getByCode(Integer code) {
        if (code == null) {
            return null;
        }
        for (CommandStatusEnum status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return null;
    }

    public static CommandStatusEnum getByName(String name) {
        if (name == null) {
            return null;
        }
        for (CommandStatusEnum status : values()) {
            if (status.getName().equals(name)) {
                return status;
            }
        }
        return null;
    }
}
