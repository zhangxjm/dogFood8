package com.satellite.monitor.processor.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.processor.mapper.AttitudeDataMapper;
import com.satellite.monitor.processor.service.AttitudeDataService;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class AttitudeDataServiceImpl extends ServiceImpl<AttitudeDataMapper, AttitudeData> implements AttitudeDataService {

    @Autowired
    private AttitudeDataMapper attitudeDataMapper;

    @Override
    @GlobalTransactional
    public boolean saveAttitudeData(AttitudeData attitudeData) {
        if (attitudeData.getCreateTime() == null) {
            attitudeData.setCreateTime(LocalDateTime.now());
        }
        return save(attitudeData);
    }

    @Override
    @GlobalTransactional
    public boolean saveAttitudeDataBatch(List<AttitudeData> list) {
        if (list == null || list.isEmpty()) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        for (AttitudeData data : list) {
            if (data.getCreateTime() == null) {
                data.setCreateTime(now);
            }
        }
        return saveBatch(list);
    }

    @Override
    public List<AttitudeData> listBySatelliteId(Long satelliteId) {
        QueryWrapper<AttitudeData> wrapper = new QueryWrapper<>();
        wrapper.eq("satellite_id", satelliteId)
                .orderByDesc("collect_time");
        return list(wrapper);
    }

    @Override
    public AttitudeData getLatestBySatelliteId(Long satelliteId) {
        QueryWrapper<AttitudeData> wrapper = new QueryWrapper<>();
        wrapper.eq("satellite_id", satelliteId)
                .orderByDesc("collect_time")
                .last("LIMIT 1");
        return getOne(wrapper);
    }
}
