package com.satellite.monitor.trace.vo;

import com.satellite.monitor.trace.entity.*;
import lombok.Data;

import java.io.Serializable;
import java.util.List;

@Data
public class FullChainDataVO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long satelliteId;

    private List<TraceTelemetryData> telemetryDataList;

    private List<TraceAttitudeData> attitudeDataList;

    private List<TraceOrbitData> orbitDataList;

    private List<TracePayloadData> payloadDataList;

    private List<TraceFaultAlert> faultAlertList;

    private List<TraceCommandRecord> commandRecordList;
}
