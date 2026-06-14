package com.oilfield.processing.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.oilfield.common.entity.AlarmRecord;
import com.oilfield.common.entity.OilWell;
import com.oilfield.common.entity.ProductionData;
import com.oilfield.common.result.Result;
import com.oilfield.processing.service.ProductionDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/data")
public class DataProcessingController {
    @Autowired
    private ProductionDataService productionDataService;

    @GetMapping("/production/page")
    public Result<Page<ProductionData>> getProductionDataPage(
            @RequestParam(required = false) Long wellId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(productionDataService.getProductionDataPage(wellId, page, size));
    }

    @GetMapping("/production/latest")
    public Result<List<ProductionData>> getLatestData(@RequestParam(defaultValue = "50") int limit) {
        return Result.success(productionDataService.getLatestData(limit));
    }

    @GetMapping("/alarm/page")
    public Result<Page<AlarmRecord>> getAlarmRecords(
            @RequestParam(required = false) Long wellId,
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(productionDataService.getAlarmRecords(wellId, status, page, size));
    }

    @PostMapping("/alarm/handle")
    public Result<String> handleAlarm(@RequestParam Long id, @RequestParam String handleResult) {
        boolean success = productionDataService.handleAlarm(id, handleResult);
        return success ? Result.success("Alarm handled successfully") : Result.error("Alarm not found");
    }

    @GetMapping("/well/page")
    public Result<Page<OilWell>> getOilWellPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(productionDataService.getOilWellPage(page, size));
    }

    @GetMapping("/well/list")
    public Result<List<OilWell>> getAllOilWells() {
        return Result.success(productionDataService.getAllOilWells());
    }

    @PostMapping("/well/status")
    public Result<String> updateWellStatus(@RequestParam Long wellId, @RequestParam Integer status) {
        boolean success = productionDataService.updateWellStatus(wellId, status);
        return success ? Result.success("Well status updated successfully") : Result.error("Well not found");
    }

    @GetMapping("/overview")
    public Result<Map<String, Object>> getOverview() {
        Map<String, Object> result = new HashMap<>();
        List<OilWell> wells = productionDataService.getAllOilWells();
        List<ProductionData> latestData = productionDataService.getLatestData(100);
        Page<AlarmRecord> alarms = productionDataService.getAlarmRecords(null, 0, 1, 100);
        
        int runningWells = 0;
        int stoppedWells = 0;
        for (OilWell well : wells) {
            if (well.getStatus() == 1) {
                runningWells++;
            } else {
                stoppedWells++;
            }
        }
        
        result.put("totalWells", wells.size());
        result.put("runningWells", runningWells);
        result.put("stoppedWells", stoppedWells);
        result.put("pendingAlarms", alarms.getTotal());
        result.put("latestData", latestData);
        return Result.success(result);
    }
}
