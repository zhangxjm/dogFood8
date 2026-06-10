package com.satellite.monitor.command.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.satellite.monitor.command.dto.CommandQueryDTO;
import com.satellite.monitor.command.entity.CommandRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CommandRecordMapper extends BaseMapper<CommandRecord> {

    IPage<CommandRecord> selectCommandList(Page<CommandRecord> page, @Param("query") CommandQueryDTO queryDTO);

    List<CommandRecord> selectPendingRetryCommands();
}
