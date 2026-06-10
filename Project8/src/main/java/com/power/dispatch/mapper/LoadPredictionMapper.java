package com.power.dispatch.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.power.dispatch.entity.LoadPrediction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface LoadPredictionMapper extends BaseMapper<LoadPrediction> {

    @Select("SELECT * FROM load_prediction WHERE region_code = #{regionCode} " +
            "AND predict_type = #{predictType} AND predict_time BETWEEN #{startTime} AND #{endTime} " +
            "AND deleted = 0 ORDER BY predict_time")
    List<LoadPrediction> findPredictions(@Param("regionCode") String regionCode,
                                         @Param("predictType") Integer predictType,
                                         @Param("startTime") LocalDateTime startTime,
                                         @Param("endTime") LocalDateTime endTime);
}
