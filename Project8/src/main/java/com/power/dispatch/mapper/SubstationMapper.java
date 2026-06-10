package com.power.dispatch.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.power.dispatch.entity.Substation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface SubstationMapper extends BaseMapper<Substation> {

    @Select("SELECT run_status, COUNT(*) as count FROM substation WHERE deleted = 0 GROUP BY run_status")
    List<Map<String, Object>> getStatusStats();

    @Select("SELECT region_code, region_name, COUNT(*) as count, SUM(current_load) as total_load " +
            "FROM substation WHERE deleted = 0 GROUP BY region_code, region_name")
    List<Map<String, Object>> getRegionStats();
}
