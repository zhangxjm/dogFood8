package com.power.dispatch.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.power.dispatch.entity.IndustrialConsumption;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface IndustrialConsumptionMapper extends BaseMapper<IndustrialConsumption> {

    @Select("SELECT industry_type, SUM(daily_consumption) as total_consumption, COUNT(DISTINCT enterprise_code) as enterprise_count " +
            "FROM industrial_consumption WHERE date(data_time) = date(#{date}) " +
            "GROUP BY industry_type")
    List<Map<String, Object>> getIndustryConsumptionStats(@Param("date") String date);

    @Select("SELECT region_code, SUM(daily_consumption) as total_consumption " +
            "FROM industrial_consumption WHERE data_time BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY region_code ORDER BY total_consumption DESC LIMIT 10")
    List<Map<String, Object>> getTopConsumptionRegions(@Param("startTime") java.time.LocalDateTime startTime,
                                                   @Param("endTime") java.time.LocalDateTime endTime);
}
