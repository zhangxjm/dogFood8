package com.oilfield.processing.service;

import com.oilfield.common.dto.ValveControlDTO;
import com.oilfield.common.entity.AlarmRecord;
import com.oilfield.common.entity.OilWell;
import com.oilfield.common.entity.ProductionData;
import com.oilfield.processing.feign.DeviceControlFeign;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
public class AnomalyDetectionService {
    @Autowired
    private ProductionDataService productionDataService;
    @Autowired
    private DeviceControlFeign deviceControlFeign;

    public String detectAnomaly(ProductionData data, OilWell well) {
        StringBuilder alarmInfo = new StringBuilder();
        
        if (data.getPressure() > well.getMaxPressure()) {
            alarmInfo.append("压力过高(").append(String.format("%.2f", data.getPressure())).append("MPa); ");
        } else if (data.getPressure() < well.getMinPressure()) {
            alarmInfo.append("压力过低(").append(String.format("%.2f", data.getPressure())).append("MPa); ");
        }
        
        if (data.getFlow() > well.getMaxFlow()) {
            alarmInfo.append("流量过大(").append(String.format("%.2f", data.getFlow())).append("m³/h); ");
        } else if (data.getFlow() < well.getMinFlow()) {
            alarmInfo.append("流量过小(").append(String.format("%.2f", data.getFlow())).append("m³/h); ");
        }
        
        if (data.getTemperature() > well.getMaxTemperature()) {
            alarmInfo.append("温度过高(").append(String.format("%.2f", data.getTemperature())).append("°C); ");
        } else if (data.getTemperature() < well.getMinTemperature()) {
            alarmInfo.append("温度过低(").append(String.format("%.2f", data.getTemperature())).append("°C); ");
        }
        
        return alarmInfo.toString();
    }

    public boolean isCriticalAnomaly(String alarmInfo) {
        return alarmInfo != null && (alarmInfo.contains("压力过高") || alarmInfo.contains("温度过高"));
    }

    public void createAlarmRecord(ProductionData data, OilWell well, String alarmInfo) {
        AlarmRecord alarm = new AlarmRecord();
        alarm.setWellId(data.getWellId());
        alarm.setWellNo(data.getWellNo());
        alarm.setAlarmType("production");
        alarm.setAlarmLevel(isCriticalAnomaly(alarmInfo) ? "critical" : "warning");
        alarm.setAlarmContent(alarmInfo);
        alarm.setAlarmValue(data.getPressure());
        alarm.setThreshold(well.getMaxPressure());
        alarm.setStatus(0);
        alarm.setAlarmTime(LocalDateTime.now());
        alarm.setCreateTime(LocalDateTime.now());
        productionDataService.saveAlarmRecord(alarm);
    }

    public void autoShutdownWell(ProductionData data, OilWell well, String alarmInfo) {
        if (well.getStatus() == 0) {
            return;
        }
        
        ValveControlDTO dto = new ValveControlDTO();
        dto.setWellId(data.getWellId());
        dto.setDeviceNo("VALVE-" + data.getWellNo());
        dto.setAction(0);
        dto.setOperator("system");
        dto.setReason("自动关井：" + alarmInfo);
        
        deviceControlFeign.controlValve(dto);
        productionDataService.updateWellStatus(data.getWellId(), 0);
    }
}
