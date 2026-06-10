package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("weather_data")
public class WeatherData implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String regionCode;
    private String regionName;
    private LocalDateTime dataTime;
    private Double temperature;
    private Double humidity;
    private Double windSpeed;
    private Integer windDirection;
    private Double pressure;
    private Double precipitation;
    private Integer weatherType;
    private String weatherDesc;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableLogic
    private Integer deleted;
}
