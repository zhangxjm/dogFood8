package com.satellite.monitor.processor.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.processor.mapper.OrbitDataMapper;
import com.satellite.monitor.processor.service.OrbitDataService;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class OrbitDataServiceImpl extends ServiceImpl<OrbitDataMapper, OrbitData> implements OrbitDataService {

    @Autowired
    private OrbitDataMapper orbitDataMapper;

    @Override
    @GlobalTransactional
    public boolean saveOrbitData(OrbitData orbitData) {
        if (orbitData.getCreateTime() == null) {
            orbitData.setCreateTime(LocalDateTime.now());
        }
        return save(orbitData);
    }

    @Override
    @GlobalTransactional
    public boolean saveOrbitDataBatch(List<OrbitData> list) {
        if (list == null || list.isEmpty()) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        for (OrbitData data : list) {
            if (data.getCreateTime() == null) {
                data.setCreateTime(now);
            }
        }
        return saveBatch(list);
    }

    @Override
    public List<OrbitData> listBySatelliteId(Long satelliteId) {
        QueryWrapper<OrbitData> wrapper = new QueryWrapper<>();
        wrapper.eq("satellite_id", satelliteId)
                .orderByDesc("collect_time");
        return list(wrapper);
    }

    @Override
    public OrbitData getLatestBySatelliteId(Long satelliteId) {
        QueryWrapper<OrbitData> wrapper = new QueryWrapper<>();
        wrapper.eq("satellite_id", satelliteId)
                .orderByDesc("collect_time")
                .last("LIMIT 1");
        return getOne(wrapper);
    }
}
