package com.oilfield.common.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("alarm_record")
public class AlarmRecord implements Serializable {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long wellId;
    private String wellNo;
    private String alarmType;
    private String alarmLevel;
    private String alarmContent;
    private Double alarmValue;
    private Double threshold;
    private Integer status;
    private String handleResult;
    private LocalDateTime alarmTime;
    private LocalDateTime handleTime;
    private LocalDateTime createTime;
}
