package com.satellite.monitor.processor.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.satellite.monitor.common.entity.PayloadData;

import java.util.List;

public interface PayloadDataService extends IService<PayloadData> {

    boolean savePayloadData(PayloadData payloadData);

    boolean savePayloadDataBatch(List<PayloadData> list);

    List<PayloadData> listBySatelliteId(Long satelliteId);

    PayloadData getLatestBySatelliteId(Long satelliteId);
}
