package com.satellite.monitor.collection.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.satellite.monitor.collection.entity.Station;

import java.util.List;

public interface StationService extends IService<Station> {

    List<Station> listAll();

    Station getByCode(String stationCode);

    boolean addStation(Station station);

    boolean updateStation(Station station);

    boolean deleteStation(Long id);
}
