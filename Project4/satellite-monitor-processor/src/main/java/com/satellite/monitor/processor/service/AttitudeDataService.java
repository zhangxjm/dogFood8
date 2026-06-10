package com.satellite.monitor.processor.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.satellite.monitor.common.entity.AttitudeData;

import java.util.List;

public interface AttitudeDataService extends IService<AttitudeData> {

    boolean saveAttitudeData(AttitudeData attitudeData);

    boolean saveAttitudeDataBatch(List<AttitudeData> list);

    List<AttitudeData> listBySatelliteId(Long satelliteId);

    AttitudeData getLatestBySatelliteId(Long satelliteId);
}
