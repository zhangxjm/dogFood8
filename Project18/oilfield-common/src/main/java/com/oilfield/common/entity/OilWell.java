package com.oilfield.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("oil_well")
public class OilWell implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String wellNo;
    private String wellName;
    private String location;
    private Double maxPressure;
    private Double minPressure;
    private Double maxFlow;
    private Double minFlow;
    private Double maxTemperature;
    private Double minTemperature;
    private Integer status;
    private String description;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
