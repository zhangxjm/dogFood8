package com.satellite.monitor.processor.service;

import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.entity.PayloadData;

public interface DataProcessService {

    void processTelemetryData(String stationCode, String satelliteId, String dataType, String payload);

    AttitudeData parseAndSaveAttitudeData(String hexData, Long satelliteId);

    OrbitData parseAndSaveOrbitData(String hexData, Long satelliteId);

    PayloadData parseAndSavePayloadData(String hexData, Long satelliteId);
}
