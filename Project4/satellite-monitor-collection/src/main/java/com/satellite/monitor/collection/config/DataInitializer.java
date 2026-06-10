package com.satellite.monitor.collection.config;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.satellite.monitor.collection.entity.Station;
import com.satellite.monitor.collection.mapper.StationMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Slf4j
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private StationMapper stationMapper;

    @Override
    public void run(String... args) {
        initStation("ST001", "北京测控站", "北京市海淀区", 116.4074, 39.9042);
        initStation("ST002", "酒泉测控站", "甘肃省酒泉市", 98.4937, 39.7426);
        initStation("ST003", "西昌测控站", "四川省西昌市", 102.2630, 27.8868);
        log.info("Station data initialization completed");
    }

    private void initStation(String stationCode, String stationName, String location, Double longitude, Double latitude) {
        LambdaQueryWrapper<Station> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Station::getStationCode, stationCode);
        Station existing = stationMapper.selectOne(wrapper);

        if (existing == null) {
            Station station = new Station();
            station.setStationCode(stationCode);
            station.setStationName(stationName);
            station.setLocation(location);
            station.setLongitude(longitude);
            station.setLatitude(latitude);
            station.setStatus(1);
            station.setDescription("初始数据 - " + stationName);
            station.setCreateTime(LocalDateTime.now());
            station.setUpdateTime(LocalDateTime.now());
            station.setDeleted(0);
            stationMapper.insert(station);
            log.info("Initialized station: {} - {}", stationCode, stationName);
        } else {
            log.debug("Station already exists: {} - {}", stationCode, stationName);
        }
    }
}
