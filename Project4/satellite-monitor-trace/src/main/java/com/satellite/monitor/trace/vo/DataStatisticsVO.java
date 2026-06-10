package com.satellite.monitor.trace.vo;

import lombok.Data;

import java.io.Serializable;
import java.util.Map;

@Data
public class DataStatisticsVO implements Serializable {

    private static final long serialVersionUID = 1L;

    private String statDate;

    private Map<Long, Long> satelliteDataCount;

    private Map<String, Long> stationDataCount;
}
