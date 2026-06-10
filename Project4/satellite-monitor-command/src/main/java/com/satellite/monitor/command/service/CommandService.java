package com.satellite.monitor.command.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.service.IService;
import com.satellite.monitor.command.dto.CommandAckDTO;
import com.satellite.monitor.command.dto.CommandQueryDTO;
import com.satellite.monitor.command.dto.CommandSendDTO;
import com.satellite.monitor.command.entity.CommandRecord;

import java.util.Map;

public interface CommandService extends IService<CommandRecord> {

    Map<String, Object> sendCommand(CommandSendDTO sendDTO);

    IPage<CommandRecord> queryCommandList(CommandQueryDTO queryDTO);

    CommandRecord getCommandById(Long id);

    boolean processCommandAck(CommandAckDTO ackDTO);

    boolean retryCommand(Long id);

    void retryFailedCommands();
}
