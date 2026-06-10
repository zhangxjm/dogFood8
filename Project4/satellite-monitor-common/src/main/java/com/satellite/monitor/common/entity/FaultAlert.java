package com.satellite.monitor.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("fault_alert")
public class FaultAlert implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long satelliteId;

    private String faultCode;

    private String faultName;

    private String faultLevel;

    private String faultDescription;

    private String faultSource;

    private String status;

    private LocalDateTime alertTime;

    private LocalDateTime handleTime;

    private String handleResult;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
