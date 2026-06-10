package com.satellite.monitor.trace.service.impl;

import com.alibaba.fastjson.JSON;
import com.alibaba.fastjson.serializer.SerializerFeature;
import com.satellite.monitor.trace.dto.TraceQueryDTO;
import com.satellite.monitor.trace.entity.*;
import com.satellite.monitor.trace.mapper.*;
import com.satellite.monitor.trace.service.TraceService;
import com.satellite.monitor.trace.vo.DataStatisticsVO;
import com.satellite.monitor.trace.vo.FaultTraceVO;
import com.satellite.monitor.trace.vo.FullChainDataVO;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class TraceServiceImpl implements TraceService {

    @Autowired
    private TraceTelemetryDataMapper telemetryDataMapper;

    @Autowired
    private TraceAttitudeDataMapper attitudeDataMapper;

    @Autowired
    private TraceOrbitDataMapper orbitDataMapper;

    @Autowired
    private TracePayloadDataMapper payloadDataMapper;

    @Autowired
    private TraceFaultAlertMapper faultAlertMapper;

    @Autowired
    private TraceCommandRecordMapper commandRecordMapper;

    @Override
    @GlobalTransactional
    public void saveTelemetryData(TraceTelemetryData data) {
        if (data.getCreateTime() == null) {
            data.setCreateTime(LocalDateTime.now());
        }
        telemetryDataMapper.insert(data);
        log.info("遥测数据保存成功, 卫星ID: {}, 采集时间: {}", data.getSatelliteId(), data.getCollectTime());
    }

    @Override
    @GlobalTransactional
    public void saveAttitudeData(TraceAttitudeData data) {
        if (data.getCreateTime() == null) {
            data.setCreateTime(LocalDateTime.now());
        }
        attitudeDataMapper.insert(data);
        log.info("姿态数据保存成功, 卫星ID: {}, 采集时间: {}", data.getSatelliteId(), data.getCollectTime());
    }

    @Override
    @GlobalTransactional
    public void saveOrbitData(TraceOrbitData data) {
        if (data.getCreateTime() == null) {
            data.setCreateTime(LocalDateTime.now());
        }
        orbitDataMapper.insert(data);
        log.info("轨道数据保存成功, 卫星ID: {}, 采集时间: {}", data.getSatelliteId(), data.getCollectTime());
    }

    @Override
    @GlobalTransactional
    public void savePayloadData(TracePayloadData data) {
        if (data.getCreateTime() == null) {
            data.setCreateTime(LocalDateTime.now());
        }
        payloadDataMapper.insert(data);
        log.info("载荷数据保存成功, 卫星ID: {}, 采集时间: {}", data.getSatelliteId(), data.getCollectTime());
    }

    @Override
    @GlobalTransactional
    public void saveFaultAlert(TraceFaultAlert data) {
        if (data.getCreateTime() == null) {
            data.setCreateTime(LocalDateTime.now());
        }
        if (data.getUpdateTime() == null) {
            data.setUpdateTime(LocalDateTime.now());
        }
        faultAlertMapper.insert(data);
        log.info("故障告警保存成功, 卫星ID: {}, 告警时间: {}", data.getSatelliteId(), data.getAlertTime());
    }

    @Override
    @GlobalTransactional
    public void saveCommandRecord(TraceCommandRecord data) {
        if (data.getCreateTime() == null) {
            data.setCreateTime(LocalDateTime.now());
        }
        commandRecordMapper.insert(data);
        log.info("指令记录保存成功, 卫星ID: {}, 发送时间: {}", data.getSatelliteId(), data.getSendTime());
    }

    @Override
    public FullChainDataVO queryFullChainData(Long satelliteId, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("查询卫星全链路数据, 卫星ID: {}, 时间范围: {} - {}", satelliteId, startTime, endTime);

        FullChainDataVO vo = new FullChainDataVO();
        vo.setSatelliteId(satelliteId);

        vo.setTelemetryDataList(telemetryDataMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setAttitudeDataList(attitudeDataMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setOrbitDataList(orbitDataMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setPayloadDataList(payloadDataMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setFaultAlertList(faultAlertMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setCommandRecordList(commandRecordMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));

        return vo;
    }

    @Override
    public FullChainDataVO queryStationHistoryData(String stationCode) {
        log.info("查询测控站历史数据, 测控站ID: {}", stationCode);

        FullChainDataVO vo = new FullChainDataVO();

        vo.setTelemetryDataList(telemetryDataMapper.selectByStationCode(stationCode));
        vo.setAttitudeDataList(attitudeDataMapper.selectByStationCode(stationCode));
        vo.setOrbitDataList(orbitDataMapper.selectByStationCode(stationCode));
        vo.setPayloadDataList(payloadDataMapper.selectByStationCode(stationCode));
        vo.setFaultAlertList(faultAlertMapper.selectByStationCode(stationCode));
        vo.setCommandRecordList(commandRecordMapper.selectByStationCode(stationCode));

        return vo;
    }

    @Override
    public FaultTraceVO queryFaultTrace(Long faultAlertId) {
        log.info("故障溯源查询, 告警ID: {}", faultAlertId);

        TraceFaultAlert faultAlert = faultAlertMapper.selectById(faultAlertId);
        if (faultAlert == null) {
            log.warn("未找到故障告警记录, ID: {}", faultAlertId);
            return null;
        }

        FaultTraceVO vo = new FaultTraceVO();
        vo.setFaultAlert(faultAlert);

        Long satelliteId = faultAlert.getSatelliteId();
        LocalDateTime alertTime = faultAlert.getAlertTime();
        LocalDateTime startTime = alertTime.minusHours(1);
        LocalDateTime endTime = alertTime.plusHours(1);

        vo.setRelatedTelemetryData(telemetryDataMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setRelatedAttitudeData(attitudeDataMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setRelatedOrbitData(orbitDataMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setRelatedPayloadData(payloadDataMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));
        vo.setRelatedCommands(commandRecordMapper.selectBySatelliteIdAndTimeRange(satelliteId, startTime, endTime));

        log.info("故障溯源查询完成, 关联遥测数据: {}条, 姿态数据: {}条, 轨道数据: {}条, 载荷数据: {}条, 指令: {}条",
                vo.getRelatedTelemetryData().size(),
                vo.getRelatedAttitudeData().size(),
                vo.getRelatedOrbitData().size(),
                vo.getRelatedPayloadData().size(),
                vo.getRelatedCommands().size());

        return vo;
    }

    @Override
    public String exportDataAsJson(TraceQueryDTO queryDTO) {
        log.info("导出数据为JSON格式, 查询条件: {}", queryDTO);

        Map<String, Object> exportData = new LinkedHashMap<>();
        exportData.put("exportTime", LocalDateTime.now().toString());
        exportData.put("queryCondition", queryDTO);

        Map<String, Object> dataMap = new LinkedHashMap<>();

        if (queryDTO.getSatelliteId() != null && queryDTO.getStartTime() != null && queryDTO.getEndTime() != null) {
            FullChainDataVO fullChainData = queryFullChainData(
                    queryDTO.getSatelliteId(), queryDTO.getStartTime(), queryDTO.getEndTime());
            dataMap.put("fullChainData", fullChainData);
        } else if (queryDTO.getStationCode() != null) {
            FullChainDataVO stationData = queryStationHistoryData(queryDTO.getStationCode());
            dataMap.put("stationData", stationData);
        } else {
            LocalDateTime startTime = queryDTO.getStartTime() != null ? queryDTO.getStartTime() : LocalDateTime.now().minusDays(7);
            LocalDateTime endTime = queryDTO.getEndTime() != null ? queryDTO.getEndTime() : LocalDateTime.now();
            dataMap.put("statisticsBySatellite", statisticsBySatellite(startTime, endTime));
            dataMap.put("statisticsByStation", statisticsByStation(startTime, endTime));
        }

        exportData.put("data", dataMap);

        return JSON.toJSONString(exportData, SerializerFeature.PrettyFormat, SerializerFeature.WriteDateUseDateFormat);
    }

    @Override
    public List<DataStatisticsVO> statisticsBySatellite(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("按卫星统计数据量, 时间范围: {} - {}", startTime, endTime);

        Map<String, DataStatisticsVO> statisticsMap = new TreeMap<>();

        mergeSatelliteStatistics(statisticsMap, telemetryDataMapper.countBySatellitePerDay(startTime, endTime));
        mergeSatelliteStatistics(statisticsMap, attitudeDataMapper.countBySatellitePerDay(startTime, endTime));
        mergeSatelliteStatistics(statisticsMap, orbitDataMapper.countBySatellitePerDay(startTime, endTime));
        mergeSatelliteStatistics(statisticsMap, payloadDataMapper.countBySatellitePerDay(startTime, endTime));
        mergeSatelliteStatistics(statisticsMap, faultAlertMapper.countBySatellitePerDay(startTime, endTime));
        mergeSatelliteStatistics(statisticsMap, commandRecordMapper.countBySatellitePerDay(startTime, endTime));

        return new ArrayList<>(statisticsMap.values());
    }

    @Override
    public List<DataStatisticsVO> statisticsByStation(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("按测控站统计数据量, 时间范围: {} - {}", startTime, endTime);

        Map<String, DataStatisticsVO> statisticsMap = new TreeMap<>();

        mergeStationStatistics(statisticsMap, telemetryDataMapper.countByStationPerDay(startTime, endTime));
        mergeStationStatistics(statisticsMap, attitudeDataMapper.countByStationPerDay(startTime, endTime));
        mergeStationStatistics(statisticsMap, orbitDataMapper.countByStationPerDay(startTime, endTime));
        mergeStationStatistics(statisticsMap, payloadDataMapper.countByStationPerDay(startTime, endTime));
        mergeStationStatistics(statisticsMap, faultAlertMapper.countByStationPerDay(startTime, endTime));
        mergeStationStatistics(statisticsMap, commandRecordMapper.countByStationPerDay(startTime, endTime));

        return new ArrayList<>(statisticsMap.values());
    }

    private void mergeSatelliteStatistics(Map<String, DataStatisticsVO> statisticsMap, List<Map<String, Object>> rawData) {
        for (Map<String, Object> row : rawData) {
            String statDate = String.valueOf(row.get("statDate"));
            Long satelliteId = row.get("satelliteId") != null ? Long.valueOf(String.valueOf(row.get("satelliteId"))) : null;
            Long count = Long.valueOf(String.valueOf(row.get("count")));

            DataStatisticsVO vo = statisticsMap.computeIfAbsent(statDate, k -> {
                DataStatisticsVO newVo = new DataStatisticsVO();
                newVo.setStatDate(k);
                newVo.setSatelliteDataCount(new HashMap<>());
                newVo.setStationDataCount(new HashMap<>());
                return newVo;
            });

            if (satelliteId != null) {
                vo.getSatelliteDataCount().merge(satelliteId, count, Long::sum);
            }
        }
    }

    private void mergeStationStatistics(Map<String, DataStatisticsVO> statisticsMap, List<Map<String, Object>> rawData) {
        for (Map<String, Object> row : rawData) {
            String statDate = String.valueOf(row.get("statDate"));
            String stationCode = row.get("stationCode") != null ? String.valueOf(row.get("stationCode")) : null;
            Long count = Long.valueOf(String.valueOf(row.get("count")));

            DataStatisticsVO vo = statisticsMap.computeIfAbsent(statDate, k -> {
                DataStatisticsVO newVo = new DataStatisticsVO();
                newVo.setStatDate(k);
                newVo.setSatelliteDataCount(new HashMap<>());
                newVo.setStationDataCount(new HashMap<>());
                return newVo;
            });

            if (stationCode != null && !"null".equals(stationCode)) {
                vo.getStationDataCount().merge(stationCode, count, Long::sum);
            }
        }
    }
}
