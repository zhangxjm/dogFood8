package com.satellite.monitor.processor.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.satellite.monitor.common.entity.PayloadData;
import com.satellite.monitor.processor.mapper.PayloadDataMapper;
import com.satellite.monitor.processor.service.PayloadDataService;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class PayloadDataServiceImpl extends ServiceImpl<PayloadDataMapper, PayloadData> implements PayloadDataService {

    @Autowired
    private PayloadDataMapper payloadDataMapper;

    @Override
    @GlobalTransactional
    public boolean savePayloadData(PayloadData payloadData) {
        if (payloadData.getCreateTime() == null) {
            payloadData.setCreateTime(LocalDateTime.now());
        }
        return save(payloadData);
    }

    @Override
    @GlobalTransactional
    public boolean savePayloadDataBatch(List<PayloadData> list) {
        if (list == null || list.isEmpty()) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        for (PayloadData data : list) {
            if (data.getCreateTime() == null) {
                data.setCreateTime(now);
            }
        }
        return saveBatch(list);
    }

    @Override
    public List<PayloadData> listBySatelliteId(Long satelliteId) {
        QueryWrapper<PayloadData> wrapper = new QueryWrapper<>();
        wrapper.eq("satellite_id", satelliteId)
                .orderByDesc("collect_time");
        return list(wrapper);
    }

    @Override
    public PayloadData getLatestBySatelliteId(Long satelliteId) {
        QueryWrapper<PayloadData> wrapper = new QueryWrapper<>();
        wrapper.eq("satellite_id", satelliteId)
                .orderByDesc("collect_time")
                .last("LIMIT 1");
        return getOne(wrapper);
    }
}
