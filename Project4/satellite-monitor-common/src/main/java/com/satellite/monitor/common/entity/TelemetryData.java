package com.satellite.monitor.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("telemetry_data")
public class TelemetryData implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long satelliteId;

    private String dataSource;

    private Double batteryVoltage;

    private Double batteryCurrent;

    private Double temperature;

    private Double solarPanelVoltage;

    private Double solarPanelCurrent;

    private String rawData;

    private LocalDateTime collectTime;

    private LocalDateTime createTime;
}
