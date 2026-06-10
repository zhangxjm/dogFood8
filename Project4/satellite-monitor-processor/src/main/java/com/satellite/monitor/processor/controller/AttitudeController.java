package com.satellite.monitor.processor.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.result.Result;
import com.satellite.monitor.processor.service.AttitudeDataService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/processor/attitude")
public class AttitudeController {

    @Autowired
    private AttitudeDataService attitudeDataService;

    @GetMapping("/list")
    public Result<List<AttitudeData>> list() {
        log.info("查询所有姿态数据");
        List<AttitudeData> list = attitudeDataService.list();
        return Result.success(list);
    }

    @GetMapping("/page")
    public Result<IPage<AttitudeData>> page(@RequestParam(defaultValue = "1") int current,
                                            @RequestParam(defaultValue = "10") int size) {
        log.info("分页查询姿态数据，当前页: {}, 每页大小: {}", current, size);
        Page<AttitudeData> page = new Page<>(current, size);
        IPage<AttitudeData> result = attitudeDataService.page(page);
        return Result.success(result);
    }

    @GetMapping("/satellite/{satelliteId}")
    public Result<List<AttitudeData>> listBySatelliteId(@PathVariable Long satelliteId) {
        log.info("根据卫星ID查询姿态数据，卫星ID: {}", satelliteId);
        List<AttitudeData> list = attitudeDataService.listBySatelliteId(satelliteId);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<AttitudeData> getById(@PathVariable Long id) {
        log.info("根据ID查询姿态数据，ID: {}", id);
        AttitudeData data = attitudeDataService.getById(id);
        if (data == null) {
            return Result.fail("姿态数据不存在");
        }
        return Result.success(data);
    }

    @GetMapping("/latest/{satelliteId}")
    public Result<AttitudeData> getLatestBySatelliteId(@PathVariable Long satelliteId) {
        log.info("查询卫星最新姿态数据，卫星ID: {}", satelliteId);
        AttitudeData data = attitudeDataService.getLatestBySatelliteId(satelliteId);
        return Result.success(data);
    }

    @PostMapping
    public Result<AttitudeData> save(@RequestBody AttitudeData attitudeData) {
        log.info("保存姿态数据，卫星ID: {}", attitudeData.getSatelliteId());
        boolean success = attitudeDataService.saveAttitudeData(attitudeData);
        if (success) {
            return Result.success("保存成功", attitudeData);
        }
        return Result.fail("保存失败");
    }

    @PutMapping
    public Result<AttitudeData> update(@RequestBody AttitudeData attitudeData) {
        log.info("更新姿态数据，ID: {}", attitudeData.getId());
        boolean success = attitudeDataService.updateById(attitudeData);
        if (success) {
            return Result.success("更新成功", attitudeData);
        }
        return Result.fail("更新失败");
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        log.info("删除姿态数据，ID: {}", id);
        boolean success = attitudeDataService.removeById(id);
        if (success) {
            return Result.success("删除成功");
        }
        return Result.fail("删除失败");
    }
}
