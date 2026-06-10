package com.satellite.monitor.collection.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("telemetry_raw_data")
public class TelemetryRawData implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private String stationCode;

    private String satelliteId;

    private String dataType;

    private String payload;

    private LocalDateTime collectTime;

    private LocalDateTime createTime;
}
