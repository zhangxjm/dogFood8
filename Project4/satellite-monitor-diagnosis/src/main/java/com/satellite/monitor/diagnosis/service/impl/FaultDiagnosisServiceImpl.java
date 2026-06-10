package com.satellite.monitor.diagnosis.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.FaultAlert;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.entity.PayloadData;
import com.satellite.monitor.common.enums.FaultLevelEnum;
import com.satellite.monitor.common.utils.MLFeatureUtil;
import com.satellite.monitor.diagnosis.mapper.FaultAlertMapper;
import com.satellite.monitor.diagnosis.producer.FaultAlertProducer;
import com.satellite.monitor.diagnosis.service.FaultDiagnosisService;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class FaultDiagnosisServiceImpl extends ServiceImpl<FaultAlertMapper, FaultAlert> implements FaultDiagnosisService {

    @Autowired
    private FaultAlertProducer faultAlertProducer;

    @Value("${diagnosis.threshold.attitude-angle-deviation:5.0}")
    private double attitudeAngleDeviationThreshold;

    @Value("${diagnosis.threshold.orbit-parameter-deviation:0.01}")
    private double orbitParameterDeviationThreshold;

    @Value("${diagnosis.z-score-threshold:3.0}")
    private double zScoreThreshold;

    private final Map<Long, List<Double>> attitudeHistory = new ConcurrentHashMap<>();
    private final Map<Long, List<Double>> orbitHistory = new ConcurrentHashMap<>();
    private final Map<Long, List<Double>> payloadHistory = new ConcurrentHashMap<>();

    private static final int HISTORY_SIZE = 100;

    @Override
    public List<FaultAlert> diagnoseAttitudeData(AttitudeData data) {
        List<FaultAlert> alerts = new ArrayList<>();
        if (data == null) {
            return alerts;
        }

        Map<String, Double> features = MLFeatureUtil.extractAttitudeFeatures(data);
        log.info("姿态数据特征提取结果: {}", features);

        boolean thresholdAnomaly = checkAttitudeThreshold(data);
        boolean zScoreAnomaly = checkAttitudeZScore(data);

        if (thresholdAnomaly || zScoreAnomaly) {
            FaultAlert alert = createFaultAlert(data.getSatelliteId(), "ATTITUDE", 
                    thresholdAnomaly, zScoreAnomaly, features);
            alerts.add(alert);
        }

        alerts.forEach(this::saveAndSendAlert);
        return alerts;
    }

    @Override
    public List<FaultAlert> diagnoseOrbitData(OrbitData data) {
        List<FaultAlert> alerts = new ArrayList<>();
        if (data == null) {
            return alerts;
        }

        Map<String, Double> features = MLFeatureUtil.extractOrbitFeatures(data);
        log.info("轨道数据特征提取结果: {}", features);

        boolean thresholdAnomaly = checkOrbitThreshold(data);
        boolean zScoreAnomaly = checkOrbitZScore(data);

        if (thresholdAnomaly || zScoreAnomaly) {
            FaultAlert alert = createFaultAlert(data.getSatelliteId(), "ORBIT", 
                    thresholdAnomaly, zScoreAnomaly, features);
            alerts.add(alert);
        }

        alerts.forEach(this::saveAndSendAlert);
        return alerts;
    }

    @Override
    public List<FaultAlert> diagnosePayloadData(PayloadData data) {
        List<FaultAlert> alerts = new ArrayList<>();
        if (data == null) {
            return alerts;
        }

        Map<String, Double> features = extractPayloadFeatures(data);
        log.info("载荷数据特征提取结果: {}", features);

        boolean thresholdAnomaly = checkPayloadThreshold(data);
        boolean zScoreAnomaly = checkPayloadZScore(data);

        if (thresholdAnomaly || zScoreAnomaly) {
            FaultAlert alert = createFaultAlert(data.getSatelliteId(), "PAYLOAD", 
                    thresholdAnomaly, zScoreAnomaly, features);
            alerts.add(alert);
        }

        alerts.forEach(this::saveAndSendAlert);
        return alerts;
    }

    @Override
    public Page<FaultAlert> getFaultHistory(Long satelliteId, String faultLevel, String status,
                                            LocalDateTime startTime, LocalDateTime endTime,
                                            Integer pageNum, Integer pageSize) {
        LambdaQueryWrapper<FaultAlert> wrapper = new LambdaQueryWrapper<>();

        if (satelliteId != null) {
            wrapper.eq(FaultAlert::getSatelliteId, satelliteId);
        }
        if (faultLevel != null && !faultLevel.isEmpty()) {
            wrapper.eq(FaultAlert::getFaultLevel, faultLevel);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(FaultAlert::getStatus, status);
        }
        if (startTime != null) {
            wrapper.ge(FaultAlert::getAlertTime, startTime);
        }
        if (endTime != null) {
            wrapper.le(FaultAlert::getAlertTime, endTime);
        }

        wrapper.orderByDesc(FaultAlert::getAlertTime);

        Page<FaultAlert> page = new Page<>(pageNum != null ? pageNum : 1, pageSize != null ? pageSize : 20);
        return this.page(page, wrapper);
    }

    @Override
    public List<FaultAlert> getRealTimeAlerts(Integer limit) {
        LambdaQueryWrapper<FaultAlert> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FaultAlert::getStatus, "未处理");
        wrapper.orderByDesc(FaultAlert::getAlertTime);
        wrapper.last("LIMIT " + (limit != null ? limit : 50));
        return this.list(wrapper);
    }

    @Override
    public Map<String, Object> getFaultStatistics() {
        Map<String, Object> result = new HashMap<>();
        result.put("totalCount", this.count());
        result.put("byLevel", baseMapper.countByFaultLevel());
        result.put("bySatellite", baseMapper.countBySatelliteId());
        return result;
    }

    @Override
    public Map<String, Object> getFaultStatisticsByTimeRange(LocalDateTime startTime, LocalDateTime endTime) {
        Map<String, Object> result = new HashMap<>();
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        result.put("startTime", startTime);
        result.put("endTime", endTime);
        result.put("byTime", baseMapper.countByTimeRange(startTime, endTime));

        LambdaQueryWrapper<FaultAlert> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(FaultAlert::getAlertTime, startTime);
        wrapper.le(FaultAlert::getAlertTime, endTime);
        result.put("totalCount", this.count(wrapper));

        return result;
    }

    @Override
    @GlobalTransactional(rollbackFor = Exception.class)
    public boolean handleFaultAlert(Long id, String handleResult) {
        FaultAlert alert = this.getById(id);
        if (alert == null) {
            log.warn("故障告警不存在, ID: {}", id);
            return false;
        }
        alert.setStatus("已处理");
        alert.setHandleTime(LocalDateTime.now());
        alert.setHandleResult(handleResult);
        alert.setUpdateTime(LocalDateTime.now());
        boolean success = this.updateById(alert);
        log.info("故障告警处理完成, ID: {}, 结果: {}", id, success);
        return success;
    }

    private boolean checkAttitudeThreshold(AttitudeData data) {
        double roll = Math.abs(data.getRollAngle() != null ? data.getRollAngle() : 0);
        double pitch = Math.abs(data.getPitchAngle() != null ? data.getPitchAngle() : 0);
        double yaw = Math.abs(data.getYawAngle() != null ? data.getYawAngle() : 0);

        boolean result = roll > attitudeAngleDeviationThreshold 
                || pitch > attitudeAngleDeviationThreshold 
                || yaw > attitudeAngleDeviationThreshold;

        if (result) {
            log.warn("姿态数据阈值异常检测 - 卫星ID: {}, Roll: {}, Pitch: {}, Yaw: {}", 
                    data.getSatelliteId(), roll, pitch, yaw);
        }
        return result;
    }

    private boolean checkOrbitThreshold(OrbitData data) {
        double semiMajorAxisDev = Math.abs((data.getSemiMajorAxis() != null ? data.getSemiMajorAxis() : 0) - 7000) / 7000.0;
        double eccentricityDev = Math.abs((data.getEccentricity() != null ? data.getEccentricity() : 0) - 0.001) / 0.001;
        double inclinationDev = Math.abs((data.getInclination() != null ? data.getInclination() : 0) - 42) / 42.0;

        boolean result = semiMajorAxisDev > orbitParameterDeviationThreshold
                || eccentricityDev > orbitParameterDeviationThreshold
                || inclinationDev > orbitParameterDeviationThreshold;

        if (result) {
            log.warn("轨道数据阈值异常检测 - 卫星ID: {}, 半长轴偏差: {}, 偏心率偏差: {}, 倾角偏差: {}", 
                    data.getSatelliteId(), semiMajorAxisDev, eccentricityDev, inclinationDev);
        }
        return result;
    }

    private boolean checkPayloadThreshold(PayloadData data) {
        double temp = data.getOperatingTemperature() != null ? data.getOperatingTemperature() : 0;
        boolean tempAnomaly = temp < -20 || temp > 60;
        boolean powerAnomaly = (data.getPowerConsumption() != null ? data.getPowerConsumption() : 0) < 0;

        if (tempAnomaly || powerAnomaly) {
            log.warn("载荷数据阈值异常检测 - 卫星ID: {}, 温度: {}, 功耗: {}", 
                    data.getSatelliteId(), temp, data.getPowerConsumption());
        }
        return tempAnomaly || powerAnomaly;
    }

    private boolean checkAttitudeZScore(AttitudeData data) {
        Long satelliteId = data.getSatelliteId();
        double magnitude = Math.sqrt(
                Math.pow(data.getRollAngle() != null ? data.getRollAngle() : 0, 2) +
                Math.pow(data.getPitchAngle() != null ? data.getPitchAngle() : 0, 2) +
                Math.pow(data.getYawAngle() != null ? data.getYawAngle() : 0, 2)
        );

        List<Double> history = attitudeHistory.computeIfAbsent(satelliteId, k -> new ArrayList<>());
        return checkZScore(history, magnitude);
    }

    private boolean checkOrbitZScore(OrbitData data) {
        Long satelliteId = data.getSatelliteId();
        double magnitude = Math.sqrt(
                Math.pow(data.getPositionX() != null ? data.getPositionX() : 0, 2) +
                Math.pow(data.getPositionY() != null ? data.getPositionY() : 0, 2) +
                Math.pow(data.getPositionZ() != null ? data.getPositionZ() : 0, 2)
        );

        List<Double> history = orbitHistory.computeIfAbsent(satelliteId, k -> new ArrayList<>());
        return checkZScore(history, magnitude);
    }

    private boolean checkPayloadZScore(PayloadData data) {
        Long satelliteId = data.getSatelliteId();
        double value = data.getOperatingTemperature() != null ? data.getOperatingTemperature() : 0;

        List<Double> history = payloadHistory.computeIfAbsent(satelliteId, k -> new ArrayList<>());
        return checkZScore(history, value);
    }

    private boolean checkZScore(List<Double> history, double value) {
        if (history.size() < 10) {
            history.add(value);
            return false;
        }

        if (history.size() >= HISTORY_SIZE) {
            history.remove(0);
        }
        history.add(value);

        List<Double> stats = MLFeatureUtil.calculateStatistics(history);
        double mean = stats.get(0);
        double std = stats.get(1);

        if (std == 0) {
            return false;
        }

        double zScore = Math.abs((value - mean) / std);
        boolean result = zScore > zScoreThreshold;

        if (result) {
            log.warn("Z-Score异常检测 - Z值: {}, 均值: {}, 标准差: {}, 当前值: {}", zScore, mean, std, value);
        }
        return result;
    }

    private Map<String, Double> extractPayloadFeatures(PayloadData data) {
        Map<String, Double> features = new HashMap<>();
        if (data == null) {
            return features;
        }
        features.put("operatingTemperature", data.getOperatingTemperature() != null ? data.getOperatingTemperature() : 0.0);
        features.put("powerConsumption", data.getPowerConsumption() != null ? data.getPowerConsumption() : 0.0);
        return features;
    }

    private FaultAlert createFaultAlert(Long satelliteId, String sourceType, 
                                         boolean thresholdAnomaly, boolean zScoreAnomaly,
                                         Map<String, Double> features) {
        FaultAlert alert = new FaultAlert();
        alert.setSatelliteId(satelliteId);
        alert.setAlertTime(LocalDateTime.now());
        alert.setCreateTime(LocalDateTime.now());
        alert.setUpdateTime(LocalDateTime.now());
        alert.setStatus("未处理");

        int anomalyScore = 0;
        String faultCode;
        String faultName;
        String description;

        switch (sourceType) {
            case "ATTITUDE":
                faultCode = "ATT_FAULT_" + System.currentTimeMillis();
                faultName = "姿态异常";
                description = "卫星姿态控制系统异常";
                if (thresholdAnomaly) anomalyScore += 5;
                if (zScoreAnomaly) anomalyScore += 3;
                break;
            case "ORBIT":
                faultCode = "ORB_FAULT_" + System.currentTimeMillis();
                faultName = "轨道异常";
                description = "卫星轨道参数异常";
                if (thresholdAnomaly) anomalyScore += 5;
                if (zScoreAnomaly) anomalyScore += 3;
                break;
            case "PAYLOAD":
                faultCode = "PLD_FAULT_" + System.currentTimeMillis();
                faultName = "载荷异常";
                description = "卫星有效载荷工作异常";
                if (thresholdAnomaly) anomalyScore += 5;
                if (zScoreAnomaly) anomalyScore += 3;
                break;
            default:
                faultCode = "UKN_FAULT_" + System.currentTimeMillis();
                faultName = "未知异常";
                description = "系统检测到未知异常";
        }

        FaultLevelEnum level;
        if (anomalyScore >= 8) {
            level = FaultLevelEnum.CRITICAL;
        } else if (anomalyScore >= 6) {
            level = FaultLevelEnum.SERIOUS;
        } else if (anomalyScore >= 4) {
            level = FaultLevelEnum.GENERAL;
        } else {
            level = FaultLevelEnum.WARNING;
        }

        alert.setFaultCode(faultCode);
        alert.setFaultName(faultName);
        alert.setFaultLevel(level.getName());
        alert.setFaultSource(sourceType);
        alert.setFaultDescription(description + " - 异常详情: " + features);

        return alert;
    }

    @GlobalTransactional(rollbackFor = Exception.class)
    public void saveAndSendAlert(FaultAlert alert) {
        this.save(alert);
        faultAlertProducer.sendFaultAlert(alert);
        log.info("故障告警已保存并发送: {}", alert);
    }
}
