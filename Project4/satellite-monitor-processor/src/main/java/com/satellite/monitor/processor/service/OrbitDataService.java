package com.satellite.monitor.processor.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.satellite.monitor.common.entity.OrbitData;

import java.util.List;

public interface OrbitDataService extends IService<OrbitData> {

    boolean saveOrbitData(OrbitData orbitData);

    boolean saveOrbitDataBatch(List<OrbitData> list);

    List<OrbitData> listBySatelliteId(Long satelliteId);

    OrbitData getLatestBySatelliteId(Long satelliteId);
}
