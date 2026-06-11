package com.satellite.monitor.diagnosis.controller;

import com.satellite.monitor.common.entity.FaultAlert;
import com.satellite.monitor.common.result.Result;
import com.satellite.monitor.diagnosis.service.FaultDiagnosisService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    @Autowired
    private FaultDiagnosisService faultDiagnosisService;

    @GetMapping
    public Result<List<FaultAlert>> getAlerts(
            @RequestParam(required = false, defaultValue = "50") Integer limit) {
        log.info("查询告警列表 - 限制数量: {}", limit);
        List<FaultAlert> alerts = faultDiagnosisService.getRealTimeAlerts(limit);
        return Result.success(alerts);
    }
}
