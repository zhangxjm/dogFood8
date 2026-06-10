package com.power.dispatch.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.power.dispatch.entity.ControlCommand;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface ControlCommandMapper extends BaseMapper<ControlCommand> {

    @Select("SELECT command_type, COUNT(*) as count FROM control_command WHERE deleted = 0 " +
            "AND date(issue_time) = date(#{date}) GROUP BY command_type")
    List<Map<String, Object>> getCommandTypeStats(@Param("date") String date);

    @Select("SELECT execute_status, COUNT(*) as count FROM control_command WHERE deleted = 0 GROUP BY execute_status")
    List<Map<String, Object>> getExecuteStatusStats();

    @Select("SELECT * FROM control_command WHERE command_no = #{commandNo} AND deleted = 0")
    ControlCommand findByCommandNo(@Param("commandNo") String commandNo);
}
