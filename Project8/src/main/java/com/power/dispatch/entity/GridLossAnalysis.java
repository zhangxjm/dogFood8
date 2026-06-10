package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("grid_loss_analysis")
public class GridLossAnalysis implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String regionCode;
    private String regionName;
    private String statisticsType;
    private LocalDateTime statisticsTime;
    private Double supplyPower;
    private Double salePower;
    private Double lossPower;
    private Double lossRate;
    private Double theoreticalLoss;
    private Double managementLoss;
    private Double lineLoss;
    private Double transformerLoss;
    private Double distributionLoss;
    private String lossReason;
    private String optimizeSuggestion;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableLogic
    private Integer deleted;
}
