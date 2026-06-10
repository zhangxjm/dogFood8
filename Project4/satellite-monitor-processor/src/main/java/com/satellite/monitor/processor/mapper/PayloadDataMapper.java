package com.satellite.monitor.processor.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.satellite.monitor.common.entity.PayloadData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface PayloadDataMapper extends BaseMapper<PayloadData> {

    int batchInsert(@Param("list") List<PayloadData> list);
}
