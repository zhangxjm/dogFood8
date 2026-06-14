package com.oilfield.processing.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.oilfield.common.entity.AlarmRecord;
import com.oilfield.common.entity.OilWell;
import com.oilfield.common.entity.ProductionData;
import com.oilfield.processing.mapper.AlarmRecordMapper;
import com.oilfield.processing.mapper.OilWellMapper;
import com.oilfield.processing.mapper.ProductionDataMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ProductionDataService {
    @Autowired
    private ProductionDataMapper productionDataMapper;
    @Autowired
    private OilWellMapper oilWellMapper;
    @Autowired
    private AlarmRecordMapper alarmRecordMapper;

    public void saveProductionData(ProductionData data) {
        productionDataMapper.insert(data);
    }

    public OilWell getOilWellById(Long wellId) {
        return oilWellMapper.selectById(wellId);
    }

    public void saveAlarmRecord(AlarmRecord alarm) {
        alarmRecordMapper.insert(alarm);
    }

    public Page<ProductionData> getProductionDataPage(Long wellId, int page, int size) {
        Page<ProductionData> pageParam = new Page<>(page, size);
        QueryWrapper<ProductionData> wrapper = new QueryWrapper<>();
        if (wellId != null) {
            wrapper.eq("well_id", wellId);
        }
        wrapper.orderByDesc("collect_time");
        return productionDataMapper.selectPage(pageParam, wrapper);
    }

    public List<ProductionData> getLatestData(int limit) {
        QueryWrapper<ProductionData> wrapper = new QueryWrapper<>();
        wrapper.orderByDesc("collect_time");
        wrapper.last("LIMIT " + limit);
        return productionDataMapper.selectList(wrapper);
    }

    public Page<AlarmRecord> getAlarmRecords(Long wellId, Integer status, int page, int size) {
        Page<AlarmRecord> pageParam = new Page<>(page, size);
        QueryWrapper<AlarmRecord> wrapper = new QueryWrapper<>();
        if (wellId != null) {
            wrapper.eq("well_id", wellId);
        }
        if (status != null) {
            wrapper.eq("status", status);
        }
        wrapper.orderByDesc("alarm_time");
        return alarmRecordMapper.selectPage(pageParam, wrapper);
    }

    public boolean handleAlarm(Long id, String handleResult) {
        AlarmRecord alarm = alarmRecordMapper.selectById(id);
        if (alarm != null) {
            alarm.setStatus(1);
            alarm.setHandleResult(handleResult);
            alarm.setHandleTime(LocalDateTime.now());
            alarmRecordMapper.updateById(alarm);
            return true;
        }
        return false;
    }

    public Page<OilWell> getOilWellPage(int page, int size) {
        Page<OilWell> pageParam = new Page<>(page, size);
        return oilWellMapper.selectPage(pageParam, null);
    }

    public List<OilWell> getAllOilWells() {
        return oilWellMapper.selectList(null);
    }

    public boolean updateWellStatus(Long wellId, Integer status) {
        OilWell well = oilWellMapper.selectById(wellId);
        if (well != null) {
            well.setStatus(status);
            well.setUpdateTime(LocalDateTime.now());
            oilWellMapper.updateById(well);
            return true;
        }
        return false;
    }
}
