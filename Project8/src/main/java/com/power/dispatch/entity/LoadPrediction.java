package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("load_prediction")
public class LoadPrediction implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String regionCode;
    private String regionName;
    private LocalDateTime predictTime;
    private Double predictValue;
    private Double predictUpper;
    private Double predictLower;
    private Double actualValue;
    private Double errorRate;
    private Integer predictType;
    private Integer predictHorizon;
    private String modelName;
    private String modelVersion;
    private Double temperature;
    private Double humidity;
    private Double weatherFactor;
    private Integer isHoliday;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableLogic
    private Integer deleted;
}
