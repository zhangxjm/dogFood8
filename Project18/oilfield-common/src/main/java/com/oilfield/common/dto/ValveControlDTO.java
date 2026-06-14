package com.oilfield.common.dto;

import lombok.Data;
import java.io.Serializable;

@Data
public class ValveControlDTO implements Serializable {
    private Long wellId;
    private Long deviceId;
    private String deviceNo;
    private Integer action;
    private String operator;
    private String reason;
}
