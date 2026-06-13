package com.scf.risk.controller;

import com.scf.common.model.Result;
import com.scf.risk.entity.WarningRecord;
import com.scf.risk.service.WarningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/warning")
public class WarningController {

    @Autowired
    private WarningService warningService;

    @PostMapping("/check")
    public Result<List<WarningRecord>> checkWarnings() {
        List<WarningRecord> records = warningService.checkWarnings();
        return Result.ok(records);
    }

    @PutMapping("/resolve/{id}")
    public Result<WarningRecord> resolveWarning(@PathVariable Long id, @RequestBody(required = false) Map<String, Object> params) {
        Long resolverId = 1L;
        if (params != null && params.get("resolverId") != null) {
            resolverId = Long.valueOf(params.get("resolverId").toString());
        }
        WarningRecord record = warningService.resolveWarning(id, resolverId);
        if (record != null) {
            return Result.ok(record);
        }
        return Result.fail("预警记录不存在");
    }

    @PutMapping("/{id}/resolve")
    public Result<WarningRecord> resolveWarningById(@PathVariable Long id) {
        WarningRecord record = warningService.resolveWarning(id, 1L);
        if (record != null) {
            return Result.ok(record);
        }
        return Result.fail("预警记录不存在");
    }

    @GetMapping("/list")
    public Result<List<WarningRecord>> list() {
        return Result.ok(warningService.findAll());
    }

    @GetMapping("/active")
    public Result<List<WarningRecord>> findActiveWarnings() {
        return Result.ok(warningService.findActiveWarnings());
    }

    @GetMapping("/entity/{entityId}/{entityType}")
    public Result<List<WarningRecord>> findByEntity(@PathVariable Long entityId, @PathVariable String entityType) {
        return Result.ok(warningService.findByEntityIdAndEntityType(entityId, entityType));
    }
}
