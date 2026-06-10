package com.satellite.monitor.command.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.satellite.monitor.command.dto.CommandQueryDTO;
import com.satellite.monitor.command.dto.CommandSendDTO;
import com.satellite.monitor.command.entity.CommandRecord;
import com.satellite.monitor.command.service.CommandService;
import com.satellite.monitor.common.result.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/command")
public class CommandController {

    @Autowired
    private CommandService commandService;

    @PostMapping("/send")
    public Result<Map<String, Object>> send(@Valid @RequestBody CommandSendDTO sendDTO) {
        log.info("接收到指令下发请求, 卫星ID: {}, 指令编码: {}, 操作员ID: {}",
                sendDTO.getSatelliteId(), sendDTO.getCommandCode(), sendDTO.getOperatorId());
        Map<String, Object> result = commandService.sendCommand(sendDTO);
        return Result.success("指令下发成功", result);
    }

    @GetMapping("/{id}")
    public Result<CommandRecord> getById(@PathVariable Long id) {
        log.info("查询指令详情, 指令ID: {}", id);
        CommandRecord record = commandService.getCommandById(id);
        if (record == null) {
            return Result.fail("指令不存在");
        }
        return Result.success(record);
    }

    @PostMapping("/list")
    public Result<Map<String, Object>> list(@RequestBody CommandQueryDTO queryDTO) {
        log.info("查询指令列表, 卫星ID: {}, 状态: {}", queryDTO.getSatelliteId(), queryDTO.getStatus());
        IPage<CommandRecord> page = commandService.queryCommandList(queryDTO);
        Map<String, Object> result = new HashMap<>();
        result.put("list", page.getRecords());
        result.put("total", page.getTotal());
        result.put("pageNum", page.getCurrent());
        result.put("pageSize", page.getSize());
        result.put("pages", page.getPages());
        return Result.success(result);
    }

    @PostMapping("/retry/{id}")
    public Result<Map<String, Object>> retry(@PathVariable Long id) {
        log.info("手动重试指令, 指令ID: {}", id);
        boolean success = commandService.retryCommand(id);
        Map<String, Object> result = new HashMap<>();
        result.put("commandId", id);
        result.put("retrySuccess", success);
        return Result.success(success ? "指令重试成功" : "指令重试失败", result);
    }
}
