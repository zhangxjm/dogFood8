package com.oilfield.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("device")
public class Device implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long wellId;
    private String deviceNo;
    private String deviceName;
    private String deviceType;
    private Integer status;
    private String location;
    private LocalDateTime lastMaintainTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
