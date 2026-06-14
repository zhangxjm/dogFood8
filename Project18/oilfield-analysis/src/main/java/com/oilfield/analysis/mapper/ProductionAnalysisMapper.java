package com.oilfield.analysis.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.oilfield.common.entity.ProductionData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface ProductionAnalysisMapper extends BaseMapper<ProductionData> {
    @Select("SELECT strftime('%Y-%m-%d', collect_time) as date, " +
            "well_id, well_no, " +
            "AVG(pressure) as avg_pressure, " +
            "AVG(flow) as avg_flow, " +
            "AVG(temperature) as avg_temperature, " +
            "SUM(daily_production) as total_production " +
            "FROM production_data " +
            "WHERE collect_time >= #{startTime} AND collect_time < #{endTime} " +
            "GROUP BY date, well_id, well_no " +
            "ORDER BY date ASC")
    List<Map<String, Object>> getProductionTrend(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Select("SELECT well_id, well_no, " +
            "AVG(pressure) as avg_pressure, " +
            "AVG(flow) as avg_flow, " +
            "AVG(temperature) as avg_temperature, " +
            "SUM(daily_production) as total_production, " +
            "COUNT(*) as data_count " +
            "FROM production_data " +
            "WHERE collect_time >= #{startTime} AND collect_time < #{endTime} " +
            "GROUP BY well_id, well_no " +
            "ORDER BY total_production DESC")
    List<Map<String, Object>> getWellProductionRanking(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
