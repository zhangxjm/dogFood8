package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("region_info")
public class RegionInfo implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String regionCode;
    private String regionName;
    private String parentCode;
    private Integer regionLevel;
    private Double area;
    private Long population;
    private Double longitude;
    private Double latitude;
    private String description;
    private Integer status;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableLogic
    private Integer deleted;
}
