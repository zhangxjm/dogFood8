package com.oilfield.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("valve_control")
public class ValveControl implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long wellId;
    private Long deviceId;
    private String deviceNo;
    private Integer action;
    private Integer beforeStatus;
    private Integer afterStatus;
    private String operator;
    private String reason;
    private LocalDateTime operateTime;
    private LocalDateTime createTime;
}
