package com.power.dispatch.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.power.dispatch.entity.GridLossAnalysis;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface GridLossAnalysisMapper extends BaseMapper<GridLossAnalysis> {

    @Select("SELECT region_code, AVG(loss_rate) as avg_loss_rate, SUM(loss_power) as total_loss_power " +
            "FROM grid_loss_analysis WHERE statistics_type = #{statisticsType} " +
            "AND date(statistics_time) = date(#{date}) AND deleted = 0 " +
            "GROUP BY region_code ORDER BY avg_loss_rate DESC")
    List<Map<String, Object>> getLossRanking(@Param("statisticsType") String statisticsType, @Param("date") String date);
}
