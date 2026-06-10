package com.satellite.monitor.common.enums;

import lombok.Getter;

@Getter
public enum DataSourceEnum {

    TELEMETRY(1, "遥测数据", "卫星实时遥测数据"),
    ATTITUDE(2, "姿态数据", "卫星姿态控制数据"),
    ORBIT(3, "轨道数据", "卫星轨道参数数据"),
    PAYLOAD(4, "载荷数据", "卫星载荷运行数据"),
    GROUND_STATION(5, "地面站", "地面测控站数据"),
    SIMULATION(6, "模拟数据", "仿真模拟数据");

    private final Integer code;

    private final String name;

    private final String description;

    DataSourceEnum(Integer code, String name, String description) {
        this.code = code;
        this.name = name;
        this.description = description;
    }

    public static DataSourceEnum getByCode(Integer code) {
        if (code == null) {
            return null;
        }
        for (DataSourceEnum source : values()) {
            if (source.getCode().equals(code)) {
                return source;
            }
        }
        return null;
    }

    public static DataSourceEnum getByName(String name) {
        if (name == null) {
            return null;
        }
        for (DataSourceEnum source : values()) {
            if (source.getName().equals(name)) {
                return source;
            }
        }
        return null;
    }
}
