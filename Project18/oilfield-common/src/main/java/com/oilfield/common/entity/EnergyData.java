package com.oilfield.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("energy_data")
public class EnergyData implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long wellId;
    private String wellNo;
    private BigDecimal powerConsumption;
    private BigDecimal waterConsumption;
    private BigDecimal gasConsumption;
    private BigDecimal efficiency;
    private LocalDateTime recordTime;
    private LocalDateTime createTime;
}
