package com.satellite.monitor.processor.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.common.entity.OrbitData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface OrbitDataMapper extends BaseMapper<OrbitData> {

    int batchInsert(@Param("list") List<OrbitData> list);
}
