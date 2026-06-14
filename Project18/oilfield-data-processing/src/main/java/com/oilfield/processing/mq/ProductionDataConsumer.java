package com.oilfield.processing.mq;

import com.alibaba.fastjson2.JSON;
import com.oilfield.common.constant.RabbitMQConstants;
import com.oilfield.common.dto.ProductionDataDTO;
import com.oilfield.common.entity.OilWell;
import com.oilfield.common.entity.ProductionData;
import com.oilfield.processing.service.AnomalyDetectionService;
import com.oilfield.processing.service.ProductionDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.stream.annotation.EnableBinding;
import org.springframework.cloud.stream.annotation.StreamListener;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component
@EnableBinding(ProductionSink.class)
public class ProductionDataConsumer {
    @Autowired
    private ProductionDataService productionDataService;
    @Autowired
    private AnomalyDetectionService anomalyDetectionService;

    @StreamListener(RabbitMQConstants.INPUT_PRODUCTION)
    public void handleProductionData(@Payload String message) {
        try {
            ProductionDataDTO dto = JSON.parseObject(message, ProductionDataDTO.class);
            
            ProductionData data = new ProductionData();
            data.setWellId(dto.getWellId());
            data.setWellNo(dto.getWellNo());
            data.setPressure(dto.getPressure());
            data.setFlow(dto.getFlow());
            data.setTemperature(dto.getTemperature());
            data.setDailyProduction(dto.getDailyProduction());
            data.setCollectTime(dto.getCollectTime() != null ? dto.getCollectTime() : LocalDateTime.now());
            data.setCreateTime(LocalDateTime.now());

            OilWell well = productionDataService.getOilWellById(dto.getWellId());
            if (well != null) {
                String alarmInfo = anomalyDetectionService.detectAnomaly(data, well);
                if (!alarmInfo.isEmpty()) {
                    data.setDataStatus(1);
                    data.setAlarmInfo(alarmInfo);
                    anomalyDetectionService.createAlarmRecord(data, well, alarmInfo);
                    
                    if (anomalyDetectionService.isCriticalAnomaly(alarmInfo)) {
                        anomalyDetectionService.autoShutdownWell(data, well, alarmInfo);
                    }
                } else {
                    data.setDataStatus(0);
                }
            }
            
            productionDataService.saveProductionData(data);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
