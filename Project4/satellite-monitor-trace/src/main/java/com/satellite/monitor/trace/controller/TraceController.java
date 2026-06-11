package com.satellite.monitor.trace.controller;

import com.satellite.monitor.common.result.Result;
import com.satellite.monitor.trace.dto.TraceQueryDTO;
import com.satellite.monitor.trace.service.TraceService;
import com.satellite.monitor.trace.vo.DataStatisticsVO;
import com.satellite.monitor.trace.vo.FaultTraceVO;
import com.satellite.monitor.trace.vo.FullChainDataVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/trace/internal")
@Api(tags = "数据溯源接口")
public class TraceController {

    @Autowired
    private TraceService traceService;

    @GetMapping("/satellite/{satelliteId}")
    @ApiOperation("按卫星ID+时间范围查询全链路数据")
    public Result<FullChainDataVO> queryFullChainData(
            @ApiParam(value = "卫星ID", required = true)
            @PathVariable Long satelliteId,
            @ApiParam(value = "开始时间", required = true)
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @ApiParam(value = "结束时间", required = true)
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {

        log.info("查询卫星全链路数据, 卫星ID: {}, 开始时间: {}, 结束时间: {}", satelliteId, startTime, endTime);
        FullChainDataVO data = traceService.queryFullChainData(satelliteId, startTime, endTime);
        return Result.success("查询成功", data);
    }

    @GetMapping("/station/{stationCode}")
    @ApiOperation("按测控站ID查询历史数据")
    public Result<FullChainDataVO> queryStationHistoryData(
            @ApiParam(value = "测控站编号", required = true)
            @PathVariable String stationCode) {

        log.info("查询测控站历史数据, 测控站编号: {}", stationCode);
        FullChainDataVO data = traceService.queryStationHistoryData(stationCode);
        return Result.success("查询成功", data);
    }

    @GetMapping("/fault/{faultAlertId}")
    @ApiOperation("故障溯源：从告警反向查询相关原始数据和解析数据")
    public Result<FaultTraceVO> queryFaultTrace(
            @ApiParam(value = "故障告警ID", required = true)
            @PathVariable Long faultAlertId) {

        log.info("故障溯源查询, 告警ID: {}", faultAlertId);
        FaultTraceVO data = traceService.queryFaultTrace(faultAlertId);
        if (data == null) {
            return Result.fail("未找到对应的故障告警记录");
        }
        return Result.success("故障溯源查询成功", data);
    }

    @PostMapping("/export")
    @ApiOperation("数据导出功能(返回JSON格式)")
    public ResponseEntity<String> exportDataAsJson(
            @RequestBody TraceQueryDTO queryDTO) {

        log.info("数据导出, 查询条件: {}", queryDTO);
        String jsonData = traceService.exportDataAsJson(queryDTO);

        String filename = "trace_data_" + System.currentTimeMillis() + ".json";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setContentDispositionFormData("attachment", 
                new String(filename.getBytes(StandardCharsets.UTF_8), StandardCharsets.ISO_8859_1));

        return ResponseEntity.ok()
                .headers(headers)
                .body(jsonData);
    }

    @GetMapping("/statistics/satellite")
    @ApiOperation("按天统计各卫星数据量")
    public Result<List<DataStatisticsVO>> statisticsBySatellite(
            @ApiParam(value = "开始时间", required = true)
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @ApiParam(value = "结束时间", required = true)
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {

        log.info("按卫星统计数据量, 开始时间: {}, 结束时间: {}", startTime, endTime);
        List<DataStatisticsVO> data = traceService.statisticsBySatellite(startTime, endTime);
        return Result.success("统计成功", data);
    }

    @GetMapping("/statistics/station")
    @ApiOperation("按天统计各测控站数据量")
    public Result<List<DataStatisticsVO>> statisticsByStation(
            @ApiParam(value = "开始时间", required = true)
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @ApiParam(value = "结束时间", required = true)
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {

        log.info("按测控站统计数据量, 开始时间: {}, 结束时间: {}", startTime, endTime);
        List<DataStatisticsVO> data = traceService.statisticsByStation(startTime, endTime);
        return Result.success("统计成功", data);
    }
}
