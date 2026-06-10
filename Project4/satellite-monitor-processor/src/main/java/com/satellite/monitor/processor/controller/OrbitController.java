package com.satellite.monitor.processor.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.result.Result;
import com.satellite.monitor.processor.service.OrbitDataService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/processor/orbit")
public class OrbitController {

    @Autowired
    private OrbitDataService orbitDataService;

    @GetMapping("/list")
    public Result<List<OrbitData>> list() {
        log.info("查询所有轨道数据");
        List<OrbitData> list = orbitDataService.list();
        return Result.success(list);
    }

    @GetMapping("/page")
    public Result<IPage<OrbitData>> page(@RequestParam(defaultValue = "1") int current,
                                         @RequestParam(defaultValue = "10") int size) {
        log.info("分页查询轨道数据，当前页: {}, 每页大小: {}", current, size);
        Page<OrbitData> page = new Page<>(current, size);
        IPage<OrbitData> result = orbitDataService.page(page);
        return Result.success(result);
    }

    @GetMapping("/satellite/{satelliteId}")
    public Result<List<OrbitData>> listBySatelliteId(@PathVariable Long satelliteId) {
        log.info("根据卫星ID查询轨道数据，卫星ID: {}", satelliteId);
        List<OrbitData> list = orbitDataService.listBySatelliteId(satelliteId);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<OrbitData> getById(@PathVariable Long id) {
        log.info("根据ID查询轨道数据，ID: {}", id);
        OrbitData data = orbitDataService.getById(id);
        if (data == null) {
            return Result.fail("轨道数据不存在");
        }
        return Result.success(data);
    }

    @GetMapping("/latest/{satelliteId}")
    public Result<OrbitData> getLatestBySatelliteId(@PathVariable Long satelliteId) {
        log.info("查询卫星最新轨道数据，卫星ID: {}", satelliteId);
        OrbitData data = orbitDataService.getLatestBySatelliteId(satelliteId);
        return Result.success(data);
    }

    @PostMapping
    public Result<OrbitData> save(@RequestBody OrbitData orbitData) {
        log.info("保存轨道数据，卫星ID: {}", orbitData.getSatelliteId());
        boolean success = orbitDataService.saveOrbitData(orbitData);
        if (success) {
            return Result.success("保存成功", orbitData);
        }
        return Result.fail("保存失败");
    }

    @PutMapping
    public Result<OrbitData> update(@RequestBody OrbitData orbitData) {
        log.info("更新轨道数据，ID: {}", orbitData.getId());
        boolean success = orbitDataService.updateById(orbitData);
        if (success) {
            return Result.success("更新成功", orbitData);
        }
        return Result.fail("更新失败");
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        log.info("删除轨道数据，ID: {}", id);
        boolean success = orbitDataService.removeById(id);
        if (success) {
            return Result.success("删除成功");
        }
        return Result.fail("删除失败");
    }
}
