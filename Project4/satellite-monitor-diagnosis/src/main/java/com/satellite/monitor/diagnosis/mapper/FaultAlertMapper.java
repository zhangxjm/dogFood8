package com.satellite.monitor.diagnosis.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.common.entity.FaultAlert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface FaultAlertMapper extends BaseMapper<FaultAlert> {

    @Select("SELECT fault_level as faultLevel, COUNT(*) as count FROM fault_alert GROUP BY fault_level")
    List<Map<String, Object>> countByFaultLevel();

    @Select("SELECT satellite_id as satelliteId, COUNT(*) as count FROM fault_alert GROUP BY satellite_id")
    List<Map<String, Object>> countBySatelliteId();

    @Select("SELECT DATE(alert_time) as alertDate, COUNT(*) as count FROM fault_alert WHERE alert_time >= #{startTime} AND alert_time <= #{endTime} GROUP BY DATE(alert_time) ORDER BY alertDate")
    List<Map<String, Object>> countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);
}
