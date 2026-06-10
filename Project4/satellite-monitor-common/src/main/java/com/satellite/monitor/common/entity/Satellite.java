package com.satellite.monitor.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("satellite")
public class Satellite implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private String satelliteCode;

    private String satelliteName;

    private String satelliteType;

    private Double orbitAltitude;

    private Double orbitInclination;

    private String status;

    private LocalDateTime launchTime;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
