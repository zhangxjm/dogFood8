package com.power.dispatch.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.power.dispatch.entity.AbnormalElectricity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface AbnormalElectricityMapper extends BaseMapper<AbnormalElectricity> {

    @Select("SELECT abnormal_type, COUNT(*) as count FROM abnormal_electricity " +
            "WHERE deleted = 0 AND date(abnormal_time) = date(#{date}) GROUP BY abnormal_type")
    List<Map<String, Object>> getAbnormalTypeStats(@Param("date") String date);

    @Select("SELECT severity_level, COUNT(*) as count FROM abnormal_electricity " +
            "WHERE deleted = 0 AND handle_status = 0 GROUP BY severity_level")
    List<Map<String, Object>> getUnhandledSeverityStats();
}
