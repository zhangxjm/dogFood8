package com.satellite.monitor.collection.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.collection.entity.TelemetryRawData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface TelemetryRawDataMapper extends BaseMapper<TelemetryRawData> {

    int batchInsert(@Param("list") List<TelemetryRawData> list);
}
