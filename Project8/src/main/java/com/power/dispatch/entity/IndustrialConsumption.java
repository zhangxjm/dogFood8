package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("industrial_consumption")
public class IndustrialConsumption implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String enterpriseCode;
    private String enterpriseName;
    private String industryType;
    private String regionCode;
    private LocalDateTime dataTime;
    private Double activePower;
    private Double reactivePower;
    private Double voltage;
    private Double current;
    private Double powerFactor;
    private Double dailyConsumption;
    private Double peakLoad;
    private Double valleyLoad;
    private Integer isAbnormal;
    private String abnormalType;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableLogic
    private Integer deleted;
}
