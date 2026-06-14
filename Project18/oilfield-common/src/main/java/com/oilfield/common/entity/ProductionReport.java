package com.oilfield.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("production_report")
public class ProductionReport implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String reportNo;
    private String reportType;
    private LocalDate reportDate;
    private Long wellId;
    private String wellNo;
    private BigDecimal totalProduction;
    private BigDecimal avgPressure;
    private BigDecimal avgFlow;
    private BigDecimal avgTemperature;
    private BigDecimal energyConsumption;
    private Integer runningHours;
    private Integer alarmCount;
    private String remark;
    private LocalDateTime createTime;
}
