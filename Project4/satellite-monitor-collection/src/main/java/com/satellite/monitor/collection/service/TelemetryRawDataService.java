package com.satellite.monitor.collection.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.satellite.monitor.collection.entity.TelemetryRawData;

import java.util.List;

public interface TelemetryRawDataService extends IService<TelemetryRawData> {

    boolean receiveData(TelemetryRawData data);

    boolean receiveBatchData(List<TelemetryRawData> dataList);

    List<TelemetryRawData> generateMockData(String stationCode, int count);
}
