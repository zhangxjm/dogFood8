package com.oilfield.analysis.service;

import cn.hutool.core.util.IdUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.oilfield.analysis.mapper.EnergyDataMapper;
import com.oilfield.analysis.mapper.ProductionAnalysisMapper;
import com.oilfield.analysis.mapper.ProductionReportMapper;
import com.oilfield.common.entity.EnergyData;
import com.oilfield.common.entity.ProductionReport;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AnalysisService {
    @Autowired
    private ProductionReportMapper productionReportMapper;
    @Autowired
    private ProductionAnalysisMapper productionAnalysisMapper;
    @Autowired
    private EnergyDataMapper energyDataMapper;

    public Page<ProductionReport> getReportPage(String reportType, LocalDate startDate, LocalDate endDate, int page, int size) {
        Page<ProductionReport> pageParam = new Page<>(page, size);
        QueryWrapper<ProductionReport> wrapper = new QueryWrapper<>();
        if (reportType != null && !reportType.isEmpty()) {
            wrapper.eq("report_type", reportType);
        }
        if (startDate != null) {
            wrapper.ge("report_date", startDate);
        }
        if (endDate != null) {
            wrapper.le("report_date", endDate);
        }
        wrapper.orderByDesc("report_date");
        return productionReportMapper.selectPage(pageParam, wrapper);
    }

    public ProductionReport generateDailyReport(LocalDate date) {
        QueryWrapper<ProductionReport> wrapper = new QueryWrapper<>();
        wrapper.eq("report_date", date);
        wrapper.eq("report_type", "daily");
        ProductionReport existing = productionReportMapper.selectOne(wrapper);
        if (existing != null) {
            return existing;
        }

        List<Map<String, Object>> dailyData = productionReportMapper.calculateDailyReport(date);
        ProductionReport totalReport = new ProductionReport();
        totalReport.setReportNo("RPT-" + date.toString().replace("-", ""));
        totalReport.setReportType("daily");
        totalReport.setReportDate(date);
        totalReport.setTotalProduction(BigDecimal.ZERO);
        totalReport.setAvgPressure(BigDecimal.ZERO);
        totalReport.setAvgFlow(BigDecimal.ZERO);
        totalReport.setAvgTemperature(BigDecimal.ZERO);
        totalReport.setEnergyConsumption(BigDecimal.ZERO);
        totalReport.setRunningHours(24);
        totalReport.setAlarmCount(0);
        totalReport.setCreateTime(LocalDateTime.now());

        BigDecimal totalPressure = BigDecimal.ZERO;
        BigDecimal totalFlow = BigDecimal.ZERO;
        BigDecimal totalTemp = BigDecimal.ZERO;
        int wellCount = 0;

        for (Map<String, Object> data : dailyData) {
            BigDecimal prod = new BigDecimal(data.get("total_prod").toString());
            totalReport.setTotalProduction(totalReport.getTotalProduction().add(prod));
            
            totalPressure = totalPressure.add(new BigDecimal(data.get("avg_pressure").toString()));
            totalFlow = totalFlow.add(new BigDecimal(data.get("avg_flow").toString()));
            totalTemp = totalTemp.add(new BigDecimal(data.get("avg_temp").toString()));
            
            totalReport.setAlarmCount(totalReport.getAlarmCount() + Integer.parseInt(data.get("alarm_count").toString()));
            wellCount++;
        }

        if (wellCount > 0) {
            totalReport.setAvgPressure(totalPressure.divide(new BigDecimal(wellCount), 2, RoundingMode.HALF_UP));
            totalReport.setAvgFlow(totalFlow.divide(new BigDecimal(wellCount), 2, RoundingMode.HALF_UP));
            totalReport.setAvgTemperature(totalTemp.divide(new BigDecimal(wellCount), 2, RoundingMode.HALF_UP));
        }

        totalReport.setEnergyConsumption(totalReport.getTotalProduction().multiply(new BigDecimal("0.85")));
        totalReport.setRemark("Daily report generated automatically");

        productionReportMapper.insert(totalReport);
        return totalReport;
    }

    public Map<String, Object> getProductionTrend(LocalDateTime startTime, LocalDateTime endTime) {
        List<Map<String, Object>> data = productionAnalysisMapper.getProductionTrend(startTime, endTime);
        Map<String, Object> result = new HashMap<>();
        result.put("data", data);
        
        BigDecimal totalProduction = BigDecimal.ZERO;
        BigDecimal totalFlow = BigDecimal.ZERO;
        for (Map<String, Object> item : data) {
            if (item.get("total_production") != null) {
                totalProduction = totalProduction.add(new BigDecimal(item.get("total_production").toString()));
            }
            if (item.get("avg_flow") != null) {
                totalFlow = totalFlow.add(new BigDecimal(item.get("avg_flow").toString()));
            }
        }
        result.put("totalProduction", totalProduction);
        result.put("avgFlow", data.size() > 0 ? totalFlow.divide(new BigDecimal(data.size()), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO);
        
        return result;
    }

    public List<Map<String, Object>> getWellProductionRanking(LocalDateTime startTime, LocalDateTime endTime) {
        return productionAnalysisMapper.getWellProductionRanking(startTime, endTime);
    }

    public Map<String, Object> getEnergyAnalysis(LocalDateTime startTime, LocalDateTime endTime) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> productionData = productionAnalysisMapper.getWellProductionRanking(startTime, endTime);
        
        BigDecimal totalEnergy = BigDecimal.ZERO;
        BigDecimal totalProduction = BigDecimal.ZERO;
        List<EnergyData> energyList = new ArrayList<>();
        
        for (Map<String, Object> item : productionData) {
            BigDecimal prod = new BigDecimal(item.get("total_production").toString());
            totalProduction = totalProduction.add(prod);
            
            BigDecimal energy = prod.multiply(new BigDecimal("0.85"));
            totalEnergy = totalEnergy.add(energy);
            
            EnergyData energyData = new EnergyData();
            energyData.setWellId(Long.parseLong(item.get("well_id").toString()));
            energyData.setWellNo(item.get("well_no").toString());
            energyData.setPowerConsumption(energy.multiply(new BigDecimal("0.6")));
            energyData.setWaterConsumption(energy.multiply(new BigDecimal("0.3")));
            energyData.setGasConsumption(energy.multiply(new BigDecimal("0.1")));
            energyData.setEfficiency(new BigDecimal("0." + (75 + new Random().nextInt(20))));
            energyData.setRecordTime(LocalDateTime.now());
            energyData.setCreateTime(LocalDateTime.now());
            
            energyList.add(energyData);
        }
        
        result.put("totalEnergyConsumption", totalEnergy);
        result.put("totalProduction", totalProduction);
        result.put("energyEfficiency", totalProduction.compareTo(BigDecimal.ZERO) > 0 
                ? totalProduction.divide(totalEnergy, 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100")) 
                : BigDecimal.ZERO);
        result.put("energyData", energyList);
        result.put("optimizationSuggestions", generateOptimizationSuggestions(energyList));
        
        return result;
    }

    private List<String> generateOptimizationSuggestions(List<EnergyData> energyList) {
        List<String> suggestions = new ArrayList<>();
        for (EnergyData data : energyList) {
            if (data.getEfficiency().compareTo(new BigDecimal("0.8")) < 0) {
                suggestions.add("油井 " + data.getWellNo() + " 能效较低(" + data.getEfficiency().multiply(new BigDecimal("100")) + "%)，建议进行设备维护检查");
            }
        }
        if (suggestions.isEmpty()) {
            suggestions.add("所有油井运行状态良好，能效水平正常");
        }
        return suggestions;
    }

    public List<EnergyData> getEnergyDataList(Long wellId, int limit) {
        QueryWrapper<EnergyData> wrapper = new QueryWrapper<>();
        if (wellId != null) {
            wrapper.eq("well_id", wellId);
        }
        wrapper.orderByDesc("record_time");
        wrapper.last("LIMIT " + limit);
        return energyDataMapper.selectList(wrapper);
    }

    public Map<String, Object> getComprehensiveAnalysis(int days) {
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(days);
        
        Map<String, Object> result = new HashMap<>();
        result.put("productionTrend", getProductionTrend(startTime, endTime));
        result.put("wellRanking", getWellProductionRanking(startTime, endTime));
        result.put("energyAnalysis", getEnergyAnalysis(startTime, endTime));
        
        return result;
    }
}
