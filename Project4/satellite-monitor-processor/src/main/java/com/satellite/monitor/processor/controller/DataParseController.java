package com.satellite.monitor.processor.controller;

import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.entity.PayloadData;
import com.satellite.monitor.common.result.Result;
import com.satellite.monitor.processor.service.DataProcessService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/processor/parse")
public class DataParseController {

    @Autowired
    private DataProcessService dataProcessService;

    @PostMapping("/attitude")
    public Result<AttitudeData> parseAttitudeData(@RequestParam String hexData,
                                                   @RequestParam Long satelliteId) {
        log.info("手动解析姿态数据，卫星ID: {}", satelliteId);
        AttitudeData data = dataProcessService.parseAndSaveAttitudeData(hexData, satelliteId);
        return Result.success("姿态数据解析成功", data);
    }

    @PostMapping("/orbit")
    public Result<OrbitData> parseOrbitData(@RequestParam String hexData,
                                             @RequestParam Long satelliteId) {
        log.info("手动解析轨道数据，卫星ID: {}", satelliteId);
        OrbitData data = dataProcessService.parseAndSaveOrbitData(hexData, satelliteId);
        return Result.success("轨道数据解析成功", data);
    }

    @PostMapping("/payload")
    public Result<PayloadData> parsePayloadData(@RequestParam String hexData,
                                                 @RequestParam Long satelliteId) {
        log.info("手动解析载荷数据，卫星ID: {}", satelliteId);
        PayloadData data = dataProcessService.parseAndSavePayloadData(hexData, satelliteId);
        return Result.success("载荷数据解析成功", data);
    }

    @PostMapping("/all")
    public Result<Map<String, Object>> parseAllData(@RequestParam String hexData,
                                                     @RequestParam Long satelliteId) {
        log.info("手动解析全部数据，卫星ID: {}", satelliteId);
        AttitudeData attitude = dataProcessService.parseAndSaveAttitudeData(hexData, satelliteId);
        OrbitData orbit = dataProcessService.parseAndSaveOrbitData(hexData, satelliteId);
        PayloadData payload = dataProcessService.parseAndSavePayloadData(hexData, satelliteId);
        Map<String, Object> result = new HashMap<>();
        result.put("attitudeData", attitude);
        result.put("orbitData", orbit);
        result.put("payloadData", payload);
        return Result.success("全部数据解析成功", result);
    }

    @PostMapping("/telemetry")
    public Result<String> processTelemetry(@RequestParam String stationCode,
                                            @RequestParam String satelliteId,
                                            @RequestParam(required = false, defaultValue = "ALL") String dataType,
                                            @RequestParam String payload) {
        log.info("手动处理遥测数据，站点: {}, 卫星: {}, 数据类型: {}", stationCode, satelliteId, dataType);
        dataProcessService.processTelemetryData(stationCode, satelliteId, dataType, payload);
        return Result.success("遥测数据处理完成");
    }
}
