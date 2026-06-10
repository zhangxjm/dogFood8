package com.satellite.monitor.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("orbit_data")
public class OrbitData implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long satelliteId;

    private Double semiMajorAxis;

    private Double eccentricity;

    private Double inclination;

    private Double raan;

    private Double argPerigee;

    private Double trueAnomaly;

    private Double positionX;

    private Double positionY;

    private Double positionZ;

    private Double velocityX;

    private Double velocityY;

    private Double velocityZ;

    private LocalDateTime collectTime;

    private LocalDateTime createTime;
}
