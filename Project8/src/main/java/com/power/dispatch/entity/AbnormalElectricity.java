package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("abnormal_electricity")
public class AbnormalElectricity implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String targetType;
    private Long targetId;
    private String targetCode;
    private String targetName;
    private String regionCode;
    private String abnormalType;
    private String abnormalDesc;
    private LocalDateTime abnormalTime;
    private Double abnormalValue;
    private Double thresholdValue;
    private Integer severityLevel;
    private Integer handleStatus;
    private String handleMeasures;
    private Long handlerId;
    private String handlerName;
    private LocalDateTime handleTime;
    private String handleResult;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableLogic
    private Integer deleted;
}
