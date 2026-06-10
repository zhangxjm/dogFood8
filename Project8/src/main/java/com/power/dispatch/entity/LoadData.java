package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("load_data")
public class LoadData implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String regionCode;
    private String regionName;
    private LocalDateTime dataTime;
    private Double activeLoad;
    private Double reactiveLoad;
    private Double voltage;
    private Double current;
    private Double powerFactor;
    private Double frequency;
    private Integer loadLevel;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableLogic
    private Integer deleted;
}
