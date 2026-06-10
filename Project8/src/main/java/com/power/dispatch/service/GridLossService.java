package com.power.dispatch.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.power.dispatch.entity.GridLossAnalysis;
import com.power.dispatch.entity.LoadData;
import com.power.dispatch.mapper.GridLossAnalysisMapper;
import com.power.dispatch.mapper.LoadDataMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class GridLossService {

    @Autowired
    private GridLossAnalysisMapper gridLossAnalysisMapper;

    @Autowired
    private LoadDataMapper loadDataMapper;

    public IPage<GridLossAnalysis> page(Integer page, Integer size, String regionCode, String statisticsType) {
        LambdaQueryWrapper<GridLossAnalysis> wrapper = new LambdaQueryWrapper<>();
        if (regionCode != null && !regionCode.isEmpty()) {
            wrapper.eq(GridLossAnalysis::getRegionCode, regionCode);
        }
        if (statisticsType != null && !statisticsType.isEmpty()) {
            wrapper.eq(GridLossAnalysis::getStatisticsType, statisticsType);
        }
        wrapper.orderByDesc(GridLossAnalysis::getStatisticsTime);
        return gridLossAnalysisMapper.selectPage(new Page<>(page, size), wrapper);
    }

    public GridLossAnalysis calculateDailyLoss(String regionCode, String regionName) {
        LocalDate today = LocalDate.now();
        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = start.plusDays(1);

        LambdaQueryWrapper<LoadData> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LoadData::getRegionCode, regionCode)
                .between(LoadData::getDataTime, start, end);
        List<LoadData> loadData = loadDataMapper.selectList(wrapper);

        double totalSupply = 0;
        double totalSale = 0;

        if (!loadData.isEmpty()) {
            double baseLoad = 800 + Math.random() * 400;
            for (LoadData ld : loadData) {
                totalSupply += ld.getActiveLoad();
                totalSale += ld.getActiveLoad() * (0.94 + Math.random() * 0.04);
            }
            totalSupply = totalSupply * baseLoad / 100;
            totalSale = totalSale * baseLoad / 100;
        } else {
            totalSupply = 50000 + Math.random() * 30000;
            totalSale = totalSupply * (0.92 + Math.random() * 0.05);
        }

        double lossPower = totalSupply - totalSale;
        double lossRate = lossPower / totalSupply * 100;

        GridLossAnalysis analysis = new GridLossAnalysis();
        analysis.setRegionCode(regionCode);
        analysis.setRegionName(regionName);
        analysis.setStatisticsType("daily");
        analysis.setStatisticsTime(start);
        analysis.setSupplyPower(Math.round(totalSupply * 100.0) / 100.0);
        analysis.setSalePower(Math.round(totalSale * 100.0) / 100.0);
        analysis.setLossPower(Math.round(lossPower * 100.0) / 100.0);
        analysis.setLossRate(Math.round(lossRate * 100.0) / 100.0);
        analysis.setTheoreticalLoss(Math.round(lossPower * 0.7 * 100.0) / 100.0);
        analysis.setManagementLoss(Math.round(lossPower * 0.3 * 100.0) / 100.0);
        analysis.setLineLoss(Math.round(lossPower * 0.45 * 100.0) / 100.0);
        analysis.setTransformerLoss(Math.round(lossPower * 0.35 * 100.0) / 100.0);
        analysis.setDistributionLoss(Math.round(lossPower * 0.2 * 100.0) / 100.0);

        String lossReason = generateLossReason(lossRate);
        analysis.setLossReason(lossReason);
        analysis.setOptimizeSuggestion(generateOptimizationSuggestion(lossRate, regionCode));

        gridLossAnalysisMapper.insert(analysis);
        return analysis;
    }

    private String generateLossReason(double lossRate) {
        List<String> reasons = new ArrayList<>();
        if (lossRate > 8) {
            reasons.add("线损率过高");
            reasons.add("老旧设备损耗大");
            reasons.add("三相不平衡度高");
            reasons.add("存在无功补偿不足");
        } else if (lossRate > 5) {
            reasons.add("负载分配不均匀");
            reasons.add("部分时段功率因数偏低");
        } else {
            reasons.add("损耗在正常范围内");
            reasons.add("设备运行状态良好");
        }
        return String.join("；", reasons);
    }

    private String generateOptimizationSuggestion(double lossRate, String regionCode) {
        List<String> suggestions = new ArrayList<>();
        if (lossRate > 8) {
            suggestions.add("建议对老旧线路进行升级改造");
            suggestions.add("增加无功补偿装置");
            suggestions.add("优化变压器运行方式");
            suggestions.add("开展线损专项排查");
        } else if (lossRate > 5) {
            suggestions.add("优化负荷分配方案");
            suggestions.add("提高功率因数至0.95以上");
            suggestions.add("定期开展设备维护");
        } else {
            suggestions.add("继续保持良好运行状态");
            suggestions.add("持续监控损耗趋势");
        }
        return String.join("；", suggestions);
    }

    public Map<String, Object> getLossTrend(String regionCode, Integer days) {
        Map<String, Object> result = new HashMap<>();
        LocalDateTime startTime = LocalDateTime.now().minusDays(days);

        LambdaQueryWrapper<GridLossAnalysis> wrapper = new LambdaQueryWrapper<>();
        if (regionCode != null && !regionCode.isEmpty()) {
            wrapper.eq(GridLossAnalysis::getRegionCode, regionCode);
        }
        wrapper.between(GridLossAnalysis::getStatisticsTime, startTime, LocalDateTime.now())
                .orderByAsc(GridLossAnalysis::getStatisticsTime);
        List<GridLossAnalysis> list = gridLossAnalysisMapper.selectList(wrapper);

        List<String> dates = new ArrayList<>();
        List<Double> lossRates = new ArrayList<>();
        List<Double> lossPowers = new ArrayList<>();

        for (GridLossAnalysis a : list) {
            dates.add(a.getStatisticsTime().toLocalDate().toString());
            lossRates.add(a.getLossRate());
            lossPowers.add(a.getLossPower());
        }

        result.put("dates", dates);
        result.put("lossRates", lossRates);
        result.put("lossPowers", lossPowers);
        return result;
    }
}
