package com.satellite.monitor.trace.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.trace.entity.TraceOrbitData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface TraceOrbitDataMapper extends BaseMapper<TraceOrbitData> {

    @Select("SELECT * FROM orbit_data WHERE satellite_id = #{satelliteId} AND collect_time BETWEEN #{startTime} AND #{endTime} ORDER BY collect_time ASC")
    List<TraceOrbitData> selectBySatelliteIdAndTimeRange(@Param("satelliteId") Long satelliteId,
                                                          @Param("startTime") LocalDateTime startTime,
                                                          @Param("endTime") LocalDateTime endTime);

    @Select("SELECT * FROM orbit_data WHERE station_code = #{stationCode} ORDER BY collect_time DESC")
    List<TraceOrbitData> selectByStationCode(@Param("stationCode") String stationCode);

    @Select("SELECT DATE(collect_time) as statDate, satellite_id as satelliteId, COUNT(*) as count FROM orbit_data WHERE collect_time BETWEEN #{startTime} AND #{endTime} GROUP BY DATE(collect_time), satellite_id ORDER BY statDate ASC")
    List<Map<String, Object>> countBySatellitePerDay(@Param("startTime") LocalDateTime startTime,
                                                      @Param("endTime") LocalDateTime endTime);

    @Select("SELECT DATE(collect_time) as statDate, station_code as stationCode, COUNT(*) as count FROM orbit_data WHERE collect_time BETWEEN #{startTime} AND #{endTime} GROUP BY DATE(collect_time), station_code ORDER BY statDate ASC")
    List<Map<String, Object>> countByStationPerDay(@Param("startTime") LocalDateTime startTime,
                                                    @Param("endTime") LocalDateTime endTime);
}
