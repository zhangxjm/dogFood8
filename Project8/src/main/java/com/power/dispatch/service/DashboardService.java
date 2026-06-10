package com.power.dispatch.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.power.dispatch.entity.*;
import com.power.dispatch.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class DashboardService {

    @Autowired
    private LoadDataMapper loadDataMapper;

    @Autowired
    private SubstationMapper substationMapper;

    @Autowired
    private ControlCommandMapper controlCommandMapper;

    @Autowired
    private AbnormalElectricityMapper abnormalElectricityMapper;

    @Autowired
    private IndustrialConsumptionMapper industrialConsumptionMapper;

    @Autowired
    private GridLossAnalysisMapper gridLossAnalysisMapper;

    @Autowired
    private RegionInfoMapper regionInfoMapper;

    public Map<String, Object> getOverview() {
        Map<String, Object> result = new HashMap<>();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime todayStart = now.toLocalDate().atStartOfDay();

        // Total load
        LambdaQueryWrapper<LoadData> loadWrapper = new LambdaQueryWrapper<>();
        loadWrapper.ge(LoadData::getDataTime, todayStart)
                .orderByDesc(LoadData::getDataTime).last("LIMIT 100");
        List<LoadData> latestLoads = loadDataMapper.selectList(loadWrapper);
        double totalLoad = latestLoads.stream().mapToDouble(LoadData::getActiveLoad).sum();
        double avgLoad = latestLoads.stream().mapToDouble(LoadData::getActiveLoad).average().orElse(0);

        result.put("totalCurrentLoad", round(totalLoad, 2));
        result.put("avgLoad", round(avgLoad, 2));

        // Substation count
        Long substationCount = substationMapper.selectCount(null);
        result.put("substationCount", substationCount);

        LambdaQueryWrapper<Substation> runWrapper = new LambdaQueryWrapper<>();
        runWrapper.eq(Substation::getRunStatus, 1);
        Long runningCount = substationMapper.selectCount(runWrapper);
        result.put("runningSubstationCount", runningCount);
        result.put("substationAvailability", substationCount > 0 ? round(runningCount * 100.0 / substationCount, 2) : 0);

        // Today commands
        LambdaQueryWrapper<ControlCommand> cmdWrapper = new LambdaQueryWrapper<>();
        cmdWrapper.ge(ControlCommand::getIssueTime, todayStart);
        Long todayCmdCount = controlCommandMapper.selectCount(cmdWrapper);
        result.put("todayCommandCount", todayCmdCount);

        // Pending abnormals
        LambdaQueryWrapper<AbnormalElectricity> abnWrapper = new LambdaQueryWrapper<>();
        abnWrapper.eq(AbnormalElectricity::getHandleStatus, 0);
        Long pendingAbnormal = abnormalElectricityMapper.selectCount(abnWrapper);
        result.put("pendingAbnormalCount", pendingAbnormal);

        // Peak and valley
        List<Map<String, Object>> loadStats = loadDataMapper.getLoadStatistics(
                now.minusDays(7), now);
        if (!loadStats.isEmpty()) {
            double maxLoad = 0, minLoad = Double.MAX_VALUE;
            for (Map<String, Object> stat : loadStats) {
                maxLoad = Math.max(maxLoad, ((Number) stat.get("max_load")).doubleValue());
                minLoad = Math.min(minLoad, ((Number) stat.get("min_load")).doubleValue());
            }
            result.put("peakLoad", round(maxLoad, 2));
            result.put("valleyLoad", round(minLoad, 2));
            result.put("peakValleyDiff", round(maxLoad - minLoad, 2));
        }

        // Region count
        Long regionCount = regionInfoMapper.selectCount(null);
        result.put("regionCount", regionCount);

        return result;
    }

    public List<Map<String, Object>> getLoadTrend(String regionCode, Integer days) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startTime = now.minusDays(days);
        return loadDataMapper.getHourlyLoadTrend(regionCode, startTime, now);
    }

    public Map<String, Object> getSubstationStatusStats() {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> stats = substationMapper.getStatusStats();
        for (Map<String, Object> stat : stats) {
            Integer status = ((Number) stat.get("run_status")).intValue();
            Long count = ((Number) stat.get("count")).longValue();
            if (status == 1) result.put("running", count);
            else if (status == 0) result.put("stopped", count);
            else if (status == 2) result.put("fault", count);
            else result.put("maintenance", count);
        }
        if (!result.containsKey("running")) result.put("running", 0L);
        if (!result.containsKey("stopped")) result.put("stopped", 0L);
        if (!result.containsKey("fault")) result.put("fault", 0L);
        if (!result.containsKey("maintenance")) result.put("maintenance", 0L);
        return result;
    }

    public List<Map<String, Object>> getIndustryConsumptionStats() {
        return industrialConsumptionMapper.getIndustryConsumptionStats(LocalDate.now().toString());
    }

    public List<Map<String, Object>> getLossRanking() {
        return gridLossAnalysisMapper.getLossRanking("daily", LocalDate.now().toString());
    }

    public List<Map<String, Object>> getRegionSubstationStats() {
        return substationMapper.getRegionStats();
    }

    public List<Map<String, Object>> getAbnormalTypeStats() {
        return abnormalElectricityMapper.getAbnormalTypeStats(LocalDate.now().toString());
    }

    private double round(double value, int scale) {
        return new BigDecimal(value).setScale(scale, RoundingMode.HALF_UP).doubleValue();
    }
}
