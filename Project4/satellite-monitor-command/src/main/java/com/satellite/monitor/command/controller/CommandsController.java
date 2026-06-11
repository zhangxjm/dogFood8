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

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/commands")
public class CommandsController {

    @Autowired
    private CommandService commandService;

    @GetMapping
    public Result<List<Map<String, Object>>> getCommands(
            @RequestParam(required = false) String satelliteId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "20") Integer pageSize) {
        log.info("查询指令列表 - 卫星ID: {}, 状态: {}", satelliteId, status);
        CommandQueryDTO queryDTO = new CommandQueryDTO();
        if (satelliteId != null && !satelliteId.isEmpty()) {
            try {
                queryDTO.setSatelliteId(Long.parseLong(satelliteId.replaceAll("\\D", "")));
            } catch (Exception e) {
                queryDTO.setSatelliteId(null);
            }
        }
        queryDTO.setStatus(status);
        queryDTO.setPageNum(pageNum);
        queryDTO.setPageSize(pageSize);
        IPage<CommandRecord> page = commandService.queryCommandList(queryDTO);
        List<Map<String, Object>> result = new ArrayList<>();
        for (CommandRecord record : page.getRecords()) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", record.getId());
            item.put("code", record.getCommandCode());
            item.put("satelliteId", "SAT" + String.format("%03d", record.getSatelliteId() % 1000));
            item.put("satelliteName", getSatelliteName(record.getSatelliteId()));
            item.put("type", record.getCommandType());
            item.put("params", record.getCommandParams());
            item.put("sendTime", record.getSendTime() != null ? record.getSendTime().toString() : "");
            item.put("status", record.getStatus());
            item.put("operator", record.getOperatorId());
            result.add(item);
        }
        return Result.success(result);
    }

    @PostMapping
    public Result<Map<String, Object>> sendCommand(@RequestBody Map<String, Object> request) {
        log.info("发送指令 - 请求参数: {}", request);
        CommandSendDTO sendDTO = new CommandSendDTO();
        String satIdStr = (String) request.get("satelliteId");
        Long satId = 1L;
        try {
            satId = Long.parseLong(satIdStr.replaceAll("\\D", ""));
        } catch (Exception e) {
            satId = 1L;
        }
        sendDTO.setSatelliteId(satId);
        sendDTO.setCommandCode("CMD" + System.currentTimeMillis());
        sendDTO.setCommandType((String) request.get("type"));
        sendDTO.setCommandParams((String) request.get("params"));
        sendDTO.setOperatorId((String) request.getOrDefault("operatorId", "OP001"));
        sendDTO.setSignature((String) request.getOrDefault("signature", ""));
        Map<String, Object> serviceResult = commandService.sendCommand(sendDTO);
        Map<String, Object> result = new HashMap<>();
        result.put("id", serviceResult.get("commandId"));
        result.put("code", sendDTO.getCommandCode());
        result.put("satelliteId", "SAT" + String.format("%03d", sendDTO.getSatelliteId() % 1000));
        result.put("satelliteName", getSatelliteName(sendDTO.getSatelliteId()));
        result.put("type", sendDTO.getCommandType());
        result.put("params", sendDTO.getCommandParams());
        result.put("sendTime", serviceResult.get("sendTime"));
        result.put("status", "执行中");
        result.put("operator", sendDTO.getOperatorId());
        return Result.success("指令下发成功", result);
    }

    private String getSatelliteName(Long satelliteId) {
        if (satelliteId == null) return "未知卫星";
        long id = satelliteId % 1000;
        switch ((int) id) {
            case 1:
                return "东方红五号";
            case 2:
                return "北斗三号G3";
            case 3:
                return "高分七号";
            default:
                return "未知卫星";
        }
    }
}
