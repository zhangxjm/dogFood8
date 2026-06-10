package com.satellite.monitor.trace.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.satellite.monitor.common.entity.CommandRecord;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("command_record")
public class TraceCommandRecord extends CommandRecord {

    private static final long serialVersionUID = 1L;

    private String stationCode;
}
