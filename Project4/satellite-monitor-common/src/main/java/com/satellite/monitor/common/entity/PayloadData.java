package com.satellite.monitor.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("payload_data")
public class PayloadData implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long satelliteId;

    private String payloadName;

    private String payloadType;

    private String payloadStatus;

    private Double operatingTemperature;

    private Double powerConsumption;

    private String dataOutput;

    private LocalDateTime collectTime;

    private LocalDateTime createTime;
}
