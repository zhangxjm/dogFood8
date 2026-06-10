package com.satellite.monitor.common.enums;

import lombok.Getter;

@Getter
public enum FaultLevelEnum {

    CRITICAL(1, "严重", "可能导致卫星任务失败或重大损失"),
    SERIOUS(2, "重要", "影响卫星正常运行，需立即处理"),
    GENERAL(3, "一般", "影响部分功能，需尽快处理"),
    WARNING(4, "警告", "轻微异常，需关注"),
    INFO(5, "提示", "仅作信息提示");

    private final Integer code;

    private final String name;

    private final String description;

    FaultLevelEnum(Integer code, String name, String description) {
        this.code = code;
        this.name = name;
        this.description = description;
    }

    public static FaultLevelEnum getByCode(Integer code) {
        if (code == null) {
            return null;
        }
        for (FaultLevelEnum level : values()) {
            if (level.getCode().equals(code)) {
                return level;
            }
        }
        return null;
    }

    public static FaultLevelEnum getByName(String name) {
        if (name == null) {
            return null;
        }
        for (FaultLevelEnum level : values()) {
            if (level.getName().equals(name)) {
                return level;
            }
        }
        return null;
    }
}
