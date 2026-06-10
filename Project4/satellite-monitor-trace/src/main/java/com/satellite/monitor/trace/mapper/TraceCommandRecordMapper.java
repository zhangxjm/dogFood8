package com.satellite.monitor.trace.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.trace.entity.TraceCommandRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface TraceCommandRecordMapper extends BaseMapper<TraceCommandRecord> {

    @Select("SELECT * FROM command_record WHERE satellite_id = #{satelliteId} AND send_time BETWEEN #{startTime} AND #{endTime} ORDER BY send_time ASC")
    List<TraceCommandRecord> selectBySatelliteIdAndTimeRange(@Param("satelliteId") Long satelliteId,
                                                              @Param("startTime") LocalDateTime startTime,
                                                              @Param("endTime") LocalDateTime endTime);

    @Select("SELECT * FROM command_record WHERE station_code = #{stationCode} ORDER BY send_time DESC")
    List<TraceCommandRecord> selectByStationCode(@Param("stationCode") String stationCode);

    @Select("SELECT DATE(send_time) as statDate, satellite_id as satelliteId, COUNT(*) as count FROM command_record WHERE send_time BETWEEN #{startTime} AND #{endTime} GROUP BY DATE(send_time), satellite_id ORDER BY statDate ASC")
    List<Map<String, Object>> countBySatellitePerDay(@Param("startTime") LocalDateTime startTime,
                                                      @Param("endTime") LocalDateTime endTime);

    @Select("SELECT DATE(send_time) as statDate, station_code as stationCode, COUNT(*) as count FROM command_record WHERE send_time BETWEEN #{startTime} AND #{endTime} GROUP BY DATE(send_time), station_code ORDER BY statDate ASC")
    List<Map<String, Object>> countByStationPerDay(@Param("startTime") LocalDateTime startTime,
                                                    @Param("endTime") LocalDateTime endTime);
}
