package com.satellite.monitor.trace.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.satellite.monitor.common.entity.TelemetryData;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("telemetry_data")
public class TraceTelemetryData extends TelemetryData {

    private static final long serialVersionUID = 1L;

    private String stationCode;
}
