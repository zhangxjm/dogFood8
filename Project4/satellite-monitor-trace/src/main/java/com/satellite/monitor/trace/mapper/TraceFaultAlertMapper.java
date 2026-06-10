package com.satellite.monitor.trace.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.trace.entity.TraceFaultAlert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface TraceFaultAlertMapper extends BaseMapper<TraceFaultAlert> {

    @Select("SELECT * FROM fault_alert WHERE satellite_id = #{satelliteId} AND alert_time BETWEEN #{startTime} AND #{endTime} ORDER BY alert_time ASC")
    List<TraceFaultAlert> selectBySatelliteIdAndTimeRange(@Param("satelliteId") Long satelliteId,
                                                           @Param("startTime") LocalDateTime startTime,
                                                           @Param("endTime") LocalDateTime endTime);

    @Select("SELECT * FROM fault_alert WHERE station_code = #{stationCode} ORDER BY alert_time DESC")
    List<TraceFaultAlert> selectByStationCode(@Param("stationCode") String stationCode);

    @Select("SELECT DATE(alert_time) as statDate, satellite_id as satelliteId, COUNT(*) as count FROM fault_alert WHERE alert_time BETWEEN #{startTime} AND #{endTime} GROUP BY DATE(alert_time), satellite_id ORDER BY statDate ASC")
    List<Map<String, Object>> countBySatellitePerDay(@Param("startTime") LocalDateTime startTime,
                                                      @Param("endTime") LocalDateTime endTime);

    @Select("SELECT DATE(alert_time) as statDate, station_code as stationCode, COUNT(*) as count FROM fault_alert WHERE alert_time BETWEEN #{startTime} AND #{endTime} GROUP BY DATE(alert_time), station_code ORDER BY statDate ASC")
    List<Map<String, Object>> countByStationPerDay(@Param("startTime") LocalDateTime startTime,
                                                    @Param("endTime") LocalDateTime endTime);
}
