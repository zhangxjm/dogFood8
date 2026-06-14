package com.oilfield.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("production_data")
public class ProductionData implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long wellId;
    private String wellNo;
    private Double pressure;
    private Double flow;
    private Double temperature;
    private Double dailyProduction;
    private Integer dataStatus;
    private String alarmInfo;
    private LocalDateTime collectTime;
    private LocalDateTime createTime;
}
