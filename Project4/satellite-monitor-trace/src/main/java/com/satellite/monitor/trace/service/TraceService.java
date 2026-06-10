package com.satellite.monitor.trace.service;

import com.satellite.monitor.trace.dto.TraceQueryDTO;
import com.satellite.monitor.trace.entity.*;
import com.satellite.monitor.trace.vo.DataStatisticsVO;
import com.satellite.monitor.trace.vo.FaultTraceVO;
import com.satellite.monitor.trace.vo.FullChainDataVO;

import java.time.LocalDateTime;
import java.util.List;

public interface TraceService {

    void saveTelemetryData(TraceTelemetryData data);

    void saveAttitudeData(TraceAttitudeData data);

    void saveOrbitData(TraceOrbitData data);

    void savePayloadData(TracePayloadData data);

    void saveFaultAlert(TraceFaultAlert data);

    void saveCommandRecord(TraceCommandRecord data);

    FullChainDataVO queryFullChainData(Long satelliteId, LocalDateTime startTime, LocalDateTime endTime);

    FullChainDataVO queryStationHistoryData(String stationCode);

    FaultTraceVO queryFaultTrace(Long faultAlertId);

    String exportDataAsJson(TraceQueryDTO queryDTO);

    List<DataStatisticsVO> statisticsBySatellite(LocalDateTime startTime, LocalDateTime endTime);

    List<DataStatisticsVO> statisticsByStation(LocalDateTime startTime, LocalDateTime endTime);
}
