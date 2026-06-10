package com.satellite.monitor.trace.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.satellite.monitor.common.entity.AttitudeData;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("attitude_data")
public class TraceAttitudeData extends AttitudeData {

    private static final long serialVersionUID = 1L;

    private String stationCode;
}
