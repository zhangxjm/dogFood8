package com.satellite.monitor.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("attitude_data")
public class AttitudeData implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long satelliteId;

    private Double rollAngle;

    private Double pitchAngle;

    private Double yawAngle;

    private Double rollRate;

    private Double pitchRate;

    private Double yawRate;

    private String controlMode;

    private LocalDateTime collectTime;

    private LocalDateTime createTime;
}
