package com.scf.asset.controller;

import com.scf.asset.entity.AssetRight;
import com.scf.asset.entity.FinancingRecord;
import com.scf.asset.entity.PledgeRecord;
import com.scf.asset.service.AssetRightService;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/asset-right")
public class AssetRightController {

    @Autowired
    private AssetRightService assetRightService;

    @PostMapping("/save")
    public Result<AssetRight> save(@RequestBody AssetRight assetRight) {
        return Result.ok(assetRightService.save(assetRight));
    }

    @GetMapping("/{id}")
    public Result<AssetRight> findById(@PathVariable Long id) {
        return Result.ok(assetRightService.findById(id).orElse(null));
    }

    @GetMapping("/enterprise/{enterpriseId}")
    public Result<List<AssetRight>> findByEnterpriseId(@PathVariable Long enterpriseId) {
        return Result.ok(assetRightService.findByEnterpriseId(enterpriseId));
    }

    @GetMapping("/status/{status}")
    public Result<List<AssetRight>> findByStatus(@PathVariable String status) {
        return Result.ok(assetRightService.findByStatus(status));
    }

    @GetMapping("/list")
    public Result<List<AssetRight>> findAll() {
        return Result.ok(assetRightService.findAll());
    }

    @PutMapping("/confirm/{id}")
    public Result<AssetRight> confirm(@PathVariable Long id) {
        AssetRight assetRight = assetRightService.confirmRight(id);
        if (assetRight == null) {
            return Result.fail("资产确权不存在");
        }
        return Result.ok(assetRight);
    }

    @PutMapping("/{id}/confirm")
    public Result<AssetRight> confirmById(@PathVariable Long id) {
        AssetRight assetRight = assetRightService.confirmRight(id);
        if (assetRight == null) {
            return Result.fail("资产确权不存在");
        }
        return Result.ok(assetRight);
    }

    @PostMapping("/pledge/{id}")
    public Result<AssetRight> pledge(@PathVariable Long id, @RequestBody PledgeRecord pledge) {
        AssetRight assetRight = assetRightService.pledge(id, pledge);
        if (assetRight == null) {
            return Result.fail("资产确权不存在");
        }
        return Result.ok(assetRight);
    }

    @PostMapping("/{id}/pledge")
    public Result<AssetRight> pledgeById(@PathVariable Long id, @RequestBody PledgeRecord pledge) {
        AssetRight assetRight = assetRightService.pledge(id, pledge);
        if (assetRight == null) {
            return Result.fail("资产确权不存在");
        }
        return Result.ok(assetRight);
    }

    @PostMapping("/financing/{id}")
    public Result<AssetRight> financing(@PathVariable Long id, @RequestBody FinancingRecord record) {
        AssetRight assetRight = assetRightService.financing(id, record);
        if (assetRight == null) {
            return Result.fail("资产确权不存在");
        }
        return Result.ok(assetRight);
    }

    @PostMapping("/{id}/financing")
    public Result<AssetRight> financingById(@PathVariable Long id, @RequestBody FinancingRecord record) {
        AssetRight assetRight = assetRightService.financing(id, record);
        if (assetRight == null) {
            return Result.fail("资产确权不存在");
        }
        return Result.ok(assetRight);
    }

    @PutMapping("/release/{id}")
    public Result<AssetRight> release(@PathVariable Long id) {
        AssetRight assetRight = assetRightService.release(id);
        if (assetRight == null) {
            return Result.fail("资产确权不存在");
        }
        return Result.ok(assetRight);
    }

    @PutMapping("/{id}/release")
    public Result<AssetRight> releaseById(@PathVariable Long id) {
        AssetRight assetRight = assetRightService.release(id);
        if (assetRight == null) {
            return Result.fail("资产确权不存在");
        }
        return Result.ok(assetRight);
    }
}
