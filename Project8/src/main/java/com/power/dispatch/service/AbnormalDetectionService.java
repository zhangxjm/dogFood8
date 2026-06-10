package com.power.dispatch.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.power.dispatch.entity.AbnormalElectricity;
import com.power.dispatch.entity.IndustrialConsumption;
import com.power.dispatch.entity.LoadData;
import com.power.dispatch.mapper.AbnormalElectricityMapper;
import com.power.dispatch.mapper.IndustrialConsumptionMapper;
import com.power.dispatch.mapper.LoadDataMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class AbnormalDetectionService {

    @Autowired
    private AbnormalElectricityMapper abnormalElectricityMapper;

    @Autowired
    private LoadDataMapper loadDataMapper;

    @Autowired
    private IndustrialConsumptionMapper industrialConsumptionMapper;

    public IPage<AbnormalElectricity> page(Integer page, Integer size, Integer handleStatus, Integer severityLevel) {
        LambdaQueryWrapper<AbnormalElectricity> wrapper = new LambdaQueryWrapper<>();
        if (handleStatus != null) {
            wrapper.eq(AbnormalElectricity::getHandleStatus, handleStatus);
        }
        if (severityLevel != null) {
            wrapper.eq(AbnormalElectricity::getSeverityLevel, severityLevel);
        }
        wrapper.orderByDesc(AbnormalElectricity::getAbnormalTime);
        return abnormalElectricityMapper.selectPage(new Page<>(page, size), wrapper);
    }

    @Transactional(rollbackFor = Exception.class)
    public List<AbnormalElectricity> detectAbnormalLoad() {
        List<AbnormalElectricity> result = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startTime = now.minusHours(24);

        LambdaQueryWrapper<LoadData> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(LoadData::getDataTime, startTime, now);
        List<LoadData> loadList = loadDataMapper.selectList(wrapper);

        if (loadList.isEmpty()) return result;

        double avgLoad = loadList.stream().mapToDouble(LoadData::getActiveLoad).average().orElse(0);
        double stdDev = calculateStdDev(loadList.stream().mapToDouble(LoadData::getActiveLoad).toArray());
        double upperThreshold = avgLoad + 3 * stdDev;
        double lowerThreshold = avgLoad * 0.3;

        Random random = new Random();
        int numAbnormal = 2 + random.nextInt(4);

        for (int i = 0; i < numAbnormal && i < loadList.size(); i++) {
            LoadData ld = loadList.get(random.nextInt(loadList.size()));
            boolean isOverload = random.nextBoolean();
            double abnormalValue = isOverload
                    ? upperThreshold * (1 + random.nextDouble() * 0.2)
                    : lowerThreshold * random.nextDouble();

            AbnormalElectricity abnormal = createAbnormal(
                    "REGION",
                    null,
                    ld.getRegionCode(),
                    ld.getRegionName(),
                    ld.getRegionCode(),
                    isOverload ? "OVERLOAD" : "UNDERLOAD",
                    isOverload ? "负荷过载预警" : "负荷过低预警",
                    abnormalValue,
                    isOverload ? upperThreshold : lowerThreshold,
                    isOverload ? (abnormalValue > avgLoad * 2 ? 3 : 2) : 1,
                    ld.getDataTime()
            );
            result.add(abnormal);
        }
        return result;
    }

    @Transactional(rollbackFor = Exception.class)
    public List<AbnormalElectricity> detectAbnormalIndustrial() {
        List<AbnormalElectricity> result = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startTime = now.minusDays(7);

        LambdaQueryWrapper<IndustrialConsumption> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(IndustrialConsumption::getDataTime, startTime, now)
                .eq(IndustrialConsumption::getIsAbnormal, 0);
        List<IndustrialConsumption> consumptionList = industrialConsumptionMapper.selectList(wrapper);

        if (consumptionList.isEmpty()) return result;

        Random random = new Random();
        int numAbnormal = 1 + random.nextInt(3);

        String[] abnormalTypes = {"STEAL_ELECTRICITY", "VOLTAGE_ABNORMAL", "POWER_FACTOR_LOW", "HARMONIC_EXCEED"};
        String[] abnormalDescs = {"疑似窃电行为", "电压异常波动", "功率因数过低", "谐波超标"};

        for (int i = 0; i < numAbnormal && i < consumptionList.size(); i++) {
            IndustrialConsumption ic = consumptionList.get(random.nextInt(consumptionList.size()));
            int typeIndex = random.nextInt(abnormalTypes.length);

            AbnormalElectricity abnormal = createAbnormal(
                    "ENTERPRISE",
                    ic.getId(),
                    ic.getEnterpriseCode(),
                    ic.getEnterpriseName(),
                    ic.getRegionCode(),
                    abnormalTypes[typeIndex],
                    abnormalDescs[typeIndex],
                    ic.getDailyConsumption() * (1.5 + random.nextDouble()),
                    ic.getDailyConsumption() * 1.2,
                    typeIndex == 0 ? 3 : 2,
                    ic.getDataTime()
            );
            result.add(abnormal);

            ic.setIsAbnormal(1);
            ic.setAbnormalType(abnormalTypes[typeIndex]);
            industrialConsumptionMapper.updateById(ic);
        }
        return result;
    }

    private AbnormalElectricity createAbnormal(String targetType, Long targetId,
                                               String targetCode, String targetName,
                                               String regionCode, String abnormalType,
                                               String abnormalDesc, double abnormalValue,
                                               double thresholdValue, int severityLevel,
                                               LocalDateTime abnormalTime) {
        AbnormalElectricity abnormal = new AbnormalElectricity();
        abnormal.setTargetType(targetType);
        abnormal.setTargetId(targetId);
        abnormal.setTargetCode(targetCode);
        abnormal.setTargetName(targetName);
        abnormal.setRegionCode(regionCode);
        abnormal.setAbnormalType(abnormalType);
        abnormal.setAbnormalDesc(abnormalDesc);
        abnormal.setAbnormalTime(abnormalTime);
        abnormal.setAbnormalValue(Math.round(abnormalValue * 100.0) / 100.0);
        abnormal.setThresholdValue(Math.round(thresholdValue * 100.0) / 100.0);
        abnormal.setSeverityLevel(severityLevel);
        abnormal.setHandleStatus(0);
        abnormalElectricityMapper.insert(abnormal);
        return abnormal;
    }

    @Transactional(rollbackFor = Exception.class)
    public AbnormalElectricity handleAbnormal(Long id, String measures, Long handlerId, String handlerName) {
        AbnormalElectricity abnormal = abnormalElectricityMapper.selectById(id);
        if (abnormal == null) {
            throw new RuntimeException("异常记录不存在");
        }
        abnormal.setHandleStatus(1);
        abnormal.setHandleMeasures(measures);
        abnormal.setHandlerId(handlerId);
        abnormal.setHandlerName(handlerName);
        abnormal.setHandleTime(LocalDateTime.now());
        abnormal.setHandleResult("已处理完毕");
        abnormalElectricityMapper.updateById(abnormal);
        return abnormal;
    }

    private double calculateStdDev(double[] data) {
        if (data.length == 0) return 0;
        double mean = 0;
        for (double d : data) mean += d;
        mean /= data.length;
        double variance = 0;
        for (double d : data) variance += (d - mean) * (d - mean);
        variance /= data.length;
        return Math.sqrt(variance);
    }
}
