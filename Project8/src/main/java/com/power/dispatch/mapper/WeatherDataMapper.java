package com.power.dispatch.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.power.dispatch.entity.WeatherData;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WeatherDataMapper extends BaseMapper<WeatherData> {
}
