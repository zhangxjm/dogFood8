package com.satellite.monitor.trace.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.satellite.monitor.common.entity.FaultAlert;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("fault_alert")
public class TraceFaultAlert extends FaultAlert {

    private static final long serialVersionUID = 1L;

    private String stationCode;
}
