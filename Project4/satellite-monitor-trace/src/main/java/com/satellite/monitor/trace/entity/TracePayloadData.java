package com.satellite.monitor.trace.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.satellite.monitor.common.entity.PayloadData;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("payload_data")
public class TracePayloadData extends PayloadData {

    private static final long serialVersionUID = 1L;

    private String stationCode;
}
