package com.satellite.monitor.processor.service.impl;

import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.entity.PayloadData;
import com.satellite.monitor.common.utils.DataParserUtil;
import com.satellite.monitor.processor.producer.ProcessedDataMqProducer;
import com.satellite.monitor.processor.service.AttitudeDataService;
import com.satellite.monitor.processor.service.DataProcessService;
import com.satellite.monitor.processor.service.OrbitDataService;
import com.satellite.monitor.processor.service.PayloadDataService;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class DataProcessServiceImpl implements DataProcessService {

    @Autowired
    private AttitudeDataService attitudeDataService;

    @Autowired
    private OrbitDataService orbitDataService;

    @Autowired
    private PayloadDataService payloadDataService;

    @Autowired
    private ProcessedDataMqProducer processedDataMqProducer;

    @Override
    @GlobalTransactional
    public void processTelemetryData(String stationCode, String satelliteId, String dataType, String payload) {
        log.info("开始处理遥测数据，站点: {}, 卫星: {}, 数据类型: {}", stationCode, satelliteId, dataType);
        try {
            Long satId = parseSatelliteId(satelliteId);
            AttitudeData attitudeData = null;
            OrbitData orbitData = null;
            PayloadData payloadData = null;

            if (dataType == null || "ALL".equalsIgnoreCase(dataType)) {
                attitudeData = parseAndSaveAttitudeData(payload, satId);
                orbitData = parseAndSaveOrbitData(payload, satId);
                payloadData = parseAndSavePayloadData(payload, satId);
            } else if ("ATTITUDE".equalsIgnoreCase(dataType)) {
                attitudeData = parseAndSaveAttitudeData(payload, satId);
            } else if ("ORBIT".equalsIgnoreCase(dataType)) {
                orbitData = parseAndSaveOrbitData(payload, satId);
            } else if ("PAYLOAD".equalsIgnoreCase(dataType)) {
                payloadData = parseAndSavePayloadData(payload, satId);
            }

            processedDataMqProducer.sendDiagnosisInput(attitudeData, orbitData, payloadData);
            log.info("遥测数据处理完成，卫星ID: {}", satId);
        } catch (Exception e) {
            log.error("遥测数据处理失败，站点: {}, 卫星: {}", stationCode, satelliteId, e);
        }
    }

    @Override
    @GlobalTransactional
    public AttitudeData parseAndSaveAttitudeData(String hexData, Long satelliteId) {
        AttitudeData attitudeData = DataParserUtil.parseAttitudeData(hexData, satelliteId);
        attitudeDataService.saveAttitudeData(attitudeData);
        processedDataMqProducer.sendAttitudeData(attitudeData);
        log.debug("姿态数据解析并保存成功，卫星ID: {}, 横滚角: {}", satelliteId, attitudeData.getRollAngle());
        return attitudeData;
    }

    @Override
    @GlobalTransactional
    public OrbitData parseAndSaveOrbitData(String hexData, Long satelliteId) {
        OrbitData orbitData = DataParserUtil.parseOrbitData(hexData, satelliteId);
        orbitDataService.saveOrbitData(orbitData);
        processedDataMqProducer.sendOrbitData(orbitData);
        log.debug("轨道数据解析并保存成功，卫星ID: {}, 半长轴: {}", satelliteId, orbitData.getSemiMajorAxis());
        return orbitData;
    }

    @Override
    @GlobalTransactional
    public PayloadData parseAndSavePayloadData(String hexData, Long satelliteId) {
        PayloadData payloadData = DataParserUtil.parsePayloadData(hexData, satelliteId);
        payloadDataService.savePayloadData(payloadData);
        processedDataMqProducer.sendPayloadData(payloadData);
        log.debug("载荷数据解析并保存成功，卫星ID: {}, 载荷名称: {}", satelliteId, payloadData.getPayloadName());
        return payloadData;
    }

    private Long parseSatelliteId(String satelliteId) {
        if (satelliteId == null) {
            return 0L;
        }
        try {
            return Long.parseLong(satelliteId);
        } catch (NumberFormatException e) {
            log.warn("卫星ID解析失败，使用默认值0，原始值: {}", satelliteId);
            return 0L;
        }
    }
}
