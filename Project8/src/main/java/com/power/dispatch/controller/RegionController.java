package com.power.dispatch.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.power.dispatch.common.Result;
import com.power.dispatch.entity.RegionInfo;
import com.power.dispatch.mapper.RegionInfoMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/region")
public class RegionController {

    @Autowired
    private RegionInfoMapper regionInfoMapper;

    @GetMapping("/list")
    public Result<List<RegionInfo>> list() {
        LambdaQueryWrapper<RegionInfo> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionInfo::getStatus, 1).orderByAsc(RegionInfo::getRegionCode);
        return Result.success(regionInfoMapper.selectList(wrapper));
    }

    @GetMapping("/{id}")
    public Result<RegionInfo> getById(@PathVariable Long id) {
        return Result.success(regionInfoMapper.selectById(id));
    }

    @PostMapping
    public Result<Boolean> add(@RequestBody RegionInfo region) {
        region.setStatus(1);
        return Result.success(regionInfoMapper.insert(region) > 0);
    }

    @PutMapping
    public Result<Boolean> update(@RequestBody RegionInfo region) {
        return Result.success(regionInfoMapper.updateById(region) > 0);
    }

    @DeleteMapping("/{id}")
    public Result<Boolean> delete(@PathVariable Long id) {
        return Result.success(regionInfoMapper.deleteById(id) > 0);
    }
}
