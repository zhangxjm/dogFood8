package com.power.dispatch.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.power.dispatch.common.PageResult;
import com.power.dispatch.common.Result;
import com.power.dispatch.entity.ControlCommand;
import com.power.dispatch.service.ControlCommandService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/command")
public class ControlCommandController {

    @Autowired
    private ControlCommandService controlCommandService;

    @PostMapping
    public Result<ControlCommand> createCommand(@RequestBody ControlCommand command,
                                                HttpServletRequest request) {
        try {
            Long userId = (Long) request.getAttribute("userId");
            String userName = (String) request.getAttribute("username");
            return Result.success(controlCommandService.createCommand(command, userId, userName));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/approve/{id}")
    public Result<ControlCommand> approveCommand(@PathVariable Long id,
                                                  @RequestBody Map<String, Object> params,
                                                  HttpServletRequest request) {
        try {
            Long approverId = (Long) request.getAttribute("userId");
            String approverName = (String) request.getAttribute("username");
            Integer approveStatus = (Integer) params.getOrDefault("approveStatus", 1);
            String approveRemark = (String) params.getOrDefault("approveRemark", "");
            return Result.success(controlCommandService.approveCommand(
                    id, approverId, approverName, approveStatus, approveRemark));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/execute/{id}")
    public Result<ControlCommand> executeCommand(@PathVariable Long id,
                                                  HttpServletRequest request) {
        try {
            Long executorId = (Long) request.getAttribute("userId");
            String executorName = (String) request.getAttribute("username");
            return Result.success(controlCommandService.executeCommand(id, executorId, executorName));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/isolate")
    public Result<ControlCommand> isolateAbnormal(@RequestBody Map<String, Object> params,
                                                   HttpServletRequest request) {
        try {
            Long userId = (Long) request.getAttribute("userId");
            String userName = (String) request.getAttribute("username");
            Long abnormalId = Long.valueOf(params.get("abnormalId").toString());
            String targetType = (String) params.get("targetType");
            Long targetId = Long.valueOf(params.get("targetId").toString());
            String targetCode = (String) params.get("targetCode");
            String targetName = (String) params.get("targetName");
            String reason = (String) params.getOrDefault("reason", "异常用电隔离");
            return Result.success(controlCommandService.isolateAbnormal(
                    abnormalId, targetType, targetId, targetCode, targetName, reason, userId, userName));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/page")
    public Result<PageResult<ControlCommand>> page(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String commandType,
            @RequestParam(required = false) Integer executeStatus) {
        IPage<ControlCommand> result = controlCommandService.page(page, size, commandType, executeStatus);
        return Result.success(PageResult.of(
                result.getTotal(), result.getPages(), result.getCurrent(), result.getSize(), result.getRecords()));
    }

    @GetMapping("/verify-chain")
    public Result<Boolean> verifyChainIntegrity() {
        return Result.success(controlCommandService.verifyChainIntegrity());
    }

    @GetMapping("/{id}")
    public Result<ControlCommand> getById(@PathVariable Long id) {
        return Result.success(controlCommandService.getById(id));
    }

    @GetMapping("/chain/{id}")
    public Result<Map<String, Object>> getChainInfo(@PathVariable Long id) {
        Map<String, Object> map = controlCommandService.getChainInfo(id);
        return Result.success(map);
    }
}
