package com.scf.asset.controller;

import com.scf.asset.entity.PledgeRecord;
import com.scf.asset.service.PledgeRecordService;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/pledge")
public class PledgeRecordController {

    @Autowired
    private PledgeRecordService pledgeRecordService;

    @GetMapping("/{id}")
    public Result<PledgeRecord> findById(@PathVariable Long id) {
        return Result.ok(pledgeRecordService.findById(id).orElse(null));
    }

    @GetMapping("/asset-right/{assetRightId}")
    public Result<List<PledgeRecord>> findByAssetRightId(@PathVariable Long assetRightId) {
        return Result.ok(pledgeRecordService.findByAssetRightId(assetRightId));
    }

    @GetMapping("/status/{status}")
    public Result<List<PledgeRecord>> findByPledgeStatus(@PathVariable String status) {
        return Result.ok(pledgeRecordService.findByPledgeStatus(status));
    }

    @PutMapping("/release/{id}")
    public Result<PledgeRecord> release(@PathVariable Long id) {
        PledgeRecord pledgeRecord = pledgeRecordService.release(id);
        if (pledgeRecord == null) {
            return Result.fail("质押记录不存在");
        }
        return Result.ok(pledgeRecord);
    }
}
