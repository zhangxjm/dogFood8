package com.satellite.monitor.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("station_info")
public class StationInfo implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private String stationCode;

    private String stationName;

    private Double longitude;

    private Double latitude;

    private Double altitude;

    private String antennaType;

    private Double frequencyBand;

    private String status;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
