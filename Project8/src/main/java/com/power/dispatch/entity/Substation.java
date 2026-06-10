package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("substation")
public class Substation implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String stationCode;
    private String stationName;
    private String stationType;
    private String regionCode;
    private String regionName;
    private String address;
    private Double longitude;
    private Double latitude;
    private Double ratedCapacity;
    private Double currentLoad;
    private Double loadRate;
    private Integer voltageLevel;
    private String transformerModel;
    private Integer runStatus;
    private Integer controlStatus;
    private Integer switchStatus;
    private String remark;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
    @TableLogic
    private Integer deleted;
}
