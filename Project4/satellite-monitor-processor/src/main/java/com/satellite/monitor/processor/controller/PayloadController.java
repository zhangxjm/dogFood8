package com.satellite.monitor.processor.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.satellite.monitor.common.entity.PayloadData;
import com.satellite.monitor.common.result.Result;
import com.satellite.monitor.processor.service.PayloadDataService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/processor/payload")
public class PayloadController {

    @Autowired
    private PayloadDataService payloadDataService;

    @GetMapping("/list")
    public Result<List<PayloadData>> list() {
        log.info("查询所有载荷数据");
        List<PayloadData> list = payloadDataService.list();
        return Result.success(list);
    }

    @GetMapping("/page")
    public Result<IPage<PayloadData>> page(@RequestParam(defaultValue = "1") int current,
                                           @RequestParam(defaultValue = "10") int size) {
        log.info("分页查询载荷数据，当前页: {}, 每页大小: {}", current, size);
        Page<PayloadData> page = new Page<>(current, size);
        IPage<PayloadData> result = payloadDataService.page(page);
        return Result.success(result);
    }

    @GetMapping("/satellite/{satelliteId}")
    public Result<List<PayloadData>> listBySatelliteId(@PathVariable Long satelliteId) {
        log.info("根据卫星ID查询载荷数据，卫星ID: {}", satelliteId);
        List<PayloadData> list = payloadDataService.listBySatelliteId(satelliteId);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<PayloadData> getById(@PathVariable Long id) {
        log.info("根据ID查询载荷数据，ID: {}", id);
        PayloadData data = payloadDataService.getById(id);
        if (data == null) {
            return Result.fail("载荷数据不存在");
        }
        return Result.success(data);
    }

    @GetMapping("/latest/{satelliteId}")
    public Result<PayloadData> getLatestBySatelliteId(@PathVariable Long satelliteId) {
        log.info("查询卫星最新载荷数据，卫星ID: {}", satelliteId);
        PayloadData data = payloadDataService.getLatestBySatelliteId(satelliteId);
        return Result.success(data);
    }

    @PostMapping
    public Result<PayloadData> save(@RequestBody PayloadData payloadData) {
        log.info("保存载荷数据，卫星ID: {}", payloadData.getSatelliteId());
        boolean success = payloadDataService.savePayloadData(payloadData);
        if (success) {
            return Result.success("保存成功", payloadData);
        }
        return Result.fail("保存失败");
    }

    @PutMapping
    public Result<PayloadData> update(@RequestBody PayloadData payloadData) {
        log.info("更新载荷数据，ID: {}", payloadData.getId());
        boolean success = payloadDataService.updateById(payloadData);
        if (success) {
            return Result.success("更新成功", payloadData);
        }
        return Result.fail("更新失败");
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        log.info("删除载荷数据，ID: {}", id);
        boolean success = payloadDataService.removeById(id);
        if (success) {
            return Result.success("删除成功");
        }
        return Result.fail("删除失败");
    }
}
