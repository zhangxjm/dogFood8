package com.power.dispatch.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.power.dispatch.entity.LoadData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface LoadDataMapper extends BaseMapper<LoadData> {

    @Select("SELECT region_code, region_name, MAX(active_load) as max_load, MIN(active_load) as min_load, AVG(active_load) as avg_load " +
            "FROM load_data WHERE data_time BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY region_code, region_name")
    List<Map<String, Object>> getLoadStatistics(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    @Select("SELECT strftime('%H', data_time) as hour, AVG(active_load) as avg_load " +
            "FROM load_data WHERE region_code = #{regionCode} AND data_time BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY strftime('%H', data_time) ORDER BY hour")
    List<Map<String, Object>> getHourlyLoadTrend(@Param("regionCode") String regionCode,
                                                @Param("startTime") LocalDateTime startTime,
                                                @Param("endTime") LocalDateTime endTime);
}
