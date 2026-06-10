package com.power.dispatch.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("control_command")
public class ControlCommand implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String commandNo;
    private String commandType;
    private String targetType;
    private Long targetId;
    private String targetCode;
    private String targetName;
    private String operationType;
    private String operationParam;
    private String commandContent;
    private Long issuerId;
    private String issuerName;
    private LocalDateTime issueTime;
    private Long approverId;
    private String approverName;
    private LocalDateTime approveTime;
    private Integer approveStatus;
    private String approveRemark;
    private Long executorId;
    private String executorName;
    private LocalDateTime executeTime;
    private Integer executeStatus;
    private String executeResult;
    private String commandHash;
    private String previousHash;
    private Integer isIsolation;
    private String isolationReason;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableLogic
    private Integer deleted;
}
