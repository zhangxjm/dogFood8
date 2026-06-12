package com.scf.canal.controller;

import com.scf.canal.entity.SyncRecord;
import com.scf.canal.service.CanalSyncService;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/sync")
public class CanalSyncController {

    @Autowired
    private CanalSyncService canalSyncService;

    @PostMapping("/data")
    public Result<SyncRecord> syncData(@RequestBody Map<String, Object> params) {
        String tableName = (String) params.get("tableName");
        String operationType = (String) params.get("operationType");
        Long recordId = params.get("recordId") != null ? Long.valueOf(params.get("recordId").toString()) : null;
        String beforeData = (String) params.get("beforeData");
        String afterData = (String) params.get("afterData");
        SyncRecord record = canalSyncService.syncData(tableName, operationType, recordId, beforeData, afterData);
        return Result.ok(record);
    }

    @GetMapping("/history/{tableName}")
    public Result<List<SyncRecord>> getSyncHistory(@PathVariable String tableName) {
        return Result.ok(canalSyncService.getSyncHistory(tableName));
    }

    @GetMapping("/failed")
    public Result<List<SyncRecord>> getFailedSyncs() {
        return Result.ok(canalSyncService.getFailedSyncs());
    }
}
