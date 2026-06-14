package com.oilfield.analysis.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.oilfield.common.entity.ProductionReport;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface ProductionReportMapper extends BaseMapper<ProductionReport> {
    @Select("SELECT well_id, well_no, AVG(pressure) as avg_pressure, AVG(flow) as avg_flow, " +
            "AVG(temperature) as avg_temp, SUM(daily_production) as total_prod, " +
            "COUNT(*) as record_count, SUM(CASE WHEN data_status = 1 THEN 1 ELSE 0 END) as alarm_count " +
            "FROM production_data WHERE DATE(collect_time) = #{date} " +
            "GROUP BY well_id, well_no")
    List<Map<String, Object>> calculateDailyReport(@Param("date") LocalDate date);

    @Select("SELECT well_id, well_no, AVG(pressure) as avg_pressure, AVG(flow) as avg_flow, " +
            "AVG(temperature) as avg_temp, SUM(daily_production) as total_prod, " +
            "COUNT(*) as record_count, SUM(CASE WHEN data_status = 1 THEN 1 ELSE 0 END) as alarm_count " +
            "FROM production_data WHERE collect_time >= #{startDate} AND collect_time < #{endDate} " +
            "GROUP BY well_id, well_no")
    List<Map<String, Object>> calculateReportByDateRange(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
}
