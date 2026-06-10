package com.satellite.monitor.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("command_record")
public class CommandRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long satelliteId;

    private String commandCode;

    private String commandName;

    private String commandType;

    private String commandParams;

    private String sender;

    private String status;

    private LocalDateTime sendTime;

    private LocalDateTime executeTime;

    private LocalDateTime finishTime;

    private String executeResult;

    private LocalDateTime createTime;
}
