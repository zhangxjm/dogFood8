package com.satellite.monitor.collection.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.satellite.monitor.collection.entity.Station;
import com.satellite.monitor.collection.mapper.StationMapper;
import com.satellite.monitor.collection.service.StationService;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class StationServiceImpl extends ServiceImpl<StationMapper, Station> implements StationService {

    @Override
    public List<Station> listAll() {
        LambdaQueryWrapper<Station> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Station::getDeleted, 0);
        wrapper.orderByAsc(Station::getId);
        return list(wrapper);
    }

    @Override
    public Station getByCode(String stationCode) {
        LambdaQueryWrapper<Station> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Station::getStationCode, stationCode);
        wrapper.eq(Station::getDeleted, 0);
        return getOne(wrapper);
    }

    @Override
    @GlobalTransactional(name = "addStation", rollbackFor = Exception.class)
    public boolean addStation(Station station) {
        station.setCreateTime(LocalDateTime.now());
        station.setUpdateTime(LocalDateTime.now());
        station.setDeleted(0);
        return save(station);
    }

    @Override
    @GlobalTransactional(name = "updateStation", rollbackFor = Exception.class)
    public boolean updateStation(Station station) {
        station.setUpdateTime(LocalDateTime.now());
        return updateById(station);
    }

    @Override
    @GlobalTransactional(name = "deleteStation", rollbackFor = Exception.class)
    public boolean deleteStation(Long id) {
        Station station = getById(id);
        if (station == null) {
            return false;
        }
        station.setDeleted(1);
        station.setUpdateTime(LocalDateTime.now());
        return updateById(station);
    }
}
