package com.satellite.monitor.processor.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.common.entity.AttitudeData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AttitudeDataMapper extends BaseMapper<AttitudeData> {

    int batchInsert(@Param("list") List<AttitudeData> list);
}
