package com.satellite.monitor.diagnosis.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.FaultAlert;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.entity.PayloadData;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface FaultDiagnosisService extends IService<FaultAlert> {

    List<FaultAlert> diagnoseAttitudeData(AttitudeData data);

    List<FaultAlert> diagnoseOrbitData(OrbitData data);

    List<FaultAlert> diagnosePayloadData(PayloadData data);

    Page<FaultAlert> getFaultHistory(Long satelliteId, String faultLevel, String status, 
                                     LocalDateTime startTime, LocalDateTime endTime, 
                                     Integer pageNum, Integer pageSize);

    List<FaultAlert> getRealTimeAlerts(Integer limit);

    Map<String, Object> getFaultStatistics();

    Map<String, Object> getFaultStatisticsByTimeRange(LocalDateTime startTime, LocalDateTime endTime);

    boolean handleFaultAlert(Long id, String handleResult);
}
