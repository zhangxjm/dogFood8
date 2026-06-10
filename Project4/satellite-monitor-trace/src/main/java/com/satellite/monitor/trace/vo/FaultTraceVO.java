package com.satellite.monitor.trace.vo;

import com.satellite.monitor.trace.entity.*;
import lombok.Data;

import java.io.Serializable;
import java.util.List;

@Data
public class FaultTraceVO implements Serializable {

    private static final long serialVersionUID = 1L;

    private TraceFaultAlert faultAlert;

    private List<TraceTelemetryData> relatedTelemetryData;

    private List<TraceAttitudeData> relatedAttitudeData;

    private List<TraceOrbitData> relatedOrbitData;

    private List<TracePayloadData> relatedPayloadData;

    private List<TraceCommandRecord> relatedCommands;
}
