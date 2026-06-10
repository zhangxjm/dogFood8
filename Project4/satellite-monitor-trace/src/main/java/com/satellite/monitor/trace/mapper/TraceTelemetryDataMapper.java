package com.satellite.monitor.trace.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.trace.entity.TraceTelemetryData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface TraceTelemetryDataMapper extends BaseMapper<TraceTelemetryData> {

    @Select("SELECT * FROM telemetry_data WHERE satellite_id = #{satelliteId} AND collect_time BETWEEN #{startTime} AND #{endTime} ORDER BY collect_time ASC")
    List<TraceTelemetryData> selectBySatelliteIdAndTimeRange(@Param("satelliteId") Long satelliteId,
                                                              @Param("startTime") LocalDateTime startTime,
                                                              @Param("endTime") LocalDateTime endTime);

    @Select("SELECT * FROM telemetry_data WHERE station_code = #{stationCode} ORDER BY collect_time DESC")
    List<TraceTelemetryData> selectByStationCode(@Param("stationCode") String stationCode);

    @Select("SELECT DATE(collect_time) as statDate, satellite_id as satelliteId, COUNT(*) as count FROM telemetry_data WHERE collect_time BETWEEN #{startTime} AND #{endTime} GROUP BY DATE(collect_time), satellite_id ORDER BY statDate ASC")
    List<Map<String, Object>> countBySatellitePerDay(@Param("startTime") LocalDateTime startTime,
                                                      @Param("endTime") LocalDateTime endTime);

    @Select("SELECT DATE(collect_time) as statDate, station_code as stationCode, COUNT(*) as count FROM telemetry_data WHERE collect_time BETWEEN #{startTime} AND #{endTime} GROUP BY DATE(collect_time), station_code ORDER BY statDate ASC")
    List<Map<String, Object>> countByStationPerDay(@Param("startTime") LocalDateTime startTime,
                                                    @Param("endTime") LocalDateTime endTime);
}
