package com.scf.canal.controller;

import com.scf.canal.entity.DataMonitor;
import com.scf.canal.service.DataMonitorService;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/monitor")
public class DataMonitorController {

    @Autowired
    private DataMonitorService dataMonitorService;

    @GetMapping("/type/{monitorType}")
    public Result<List<DataMonitor>> getMonitorByType(@PathVariable String monitorType) {
        return Result.ok(dataMonitorService.getMonitorByType(monitorType));
    }

    @GetMapping("/warnings")
    public Result<List<DataMonitor>> getWarnings() {
        return Result.ok(dataMonitorService.getWarnings());
    }

    @GetMapping("/all")
    public Result<List<DataMonitor>> getAllMonitors() {
        return Result.ok(dataMonitorService.getAllMonitors());
    }

    @GetMapping("/list")
    public Result<List<DataMonitor>> list() {
        return Result.ok(dataMonitorService.getAllMonitors());
    }
}
