package com.power.dispatch.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.power.dispatch.common.PageResult;
import com.power.dispatch.common.Result;
import com.power.dispatch.entity.Substation;
import com.power.dispatch.mapper.SubstationMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/substation")
public class SubstationController {

    @Autowired
    private SubstationMapper substationMapper;

    @GetMapping("/page")
    public Result<PageResult<Substation>> page(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String regionCode,
            @RequestParam(required = false) Integer runStatus,
            @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<Substation> wrapper = new LambdaQueryWrapper<>();
        if (regionCode != null && !regionCode.isEmpty()) {
            wrapper.eq(Substation::getRegionCode, regionCode);
        }
        if (runStatus != null) {
            wrapper.eq(Substation::getRunStatus, runStatus);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Substation::getStationName, keyword)
                    .or().like(Substation::getStationCode, keyword));
        }
        wrapper.orderByDesc(Substation::getCreateTime);
        IPage<Substation> result = substationMapper.selectPage(new Page<>(page, size), wrapper);
        return Result.success(PageResult.of(
                result.getTotal(), result.getPages(), result.getCurrent(), result.getSize(), result.getRecords()));
    }

    @GetMapping("/list")
    public Result<java.util.List<Substation>> list(
            @RequestParam(required = false) String regionCode,
            @RequestParam(required = false) Integer runStatus) {
        LambdaQueryWrapper<Substation> wrapper = new LambdaQueryWrapper<>();
        if (regionCode != null && !regionCode.isEmpty()) {
            wrapper.eq(Substation::getRegionCode, regionCode);
        }
        if (runStatus != null) {
            wrapper.eq(Substation::getRunStatus, runStatus);
        }
        wrapper.orderByDesc(Substation::getCreateTime);
        return Result.success(substationMapper.selectList(wrapper));
    }

    @GetMapping("/{id}")
    public Result<Substation> getById(@PathVariable Long id) {
        return Result.success(substationMapper.selectById(id));
    }

    @PostMapping
    public Result<Boolean> add(@RequestBody Substation substation) {
        substation.setUpdateTime(LocalDateTime.now());
        return Result.success(substationMapper.insert(substation) > 0);
    }

    @PutMapping
    public Result<Boolean> update(@RequestBody Substation substation) {
        substation.setUpdateTime(LocalDateTime.now());
        return Result.success(substationMapper.updateById(substation) > 0);
    }

    @DeleteMapping("/{id}")
    public Result<Boolean> delete(@PathVariable Long id) {
        return Result.success(substationMapper.deleteById(id) > 0);
    }
}
