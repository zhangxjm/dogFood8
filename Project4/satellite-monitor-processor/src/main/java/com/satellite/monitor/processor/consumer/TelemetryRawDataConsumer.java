package com.satellite.monitor.processor.consumer;

import com.alibaba.fastjson.JSON;
import com.alibaba.fastjson.JSONObject;
import com.satellite.monitor.common.constant.TopicConstants;
import com.satellite.monitor.processor.service.DataProcessService;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.annotation.RocketMQMessageListener;
import org.apache.rocketmq.spring.core.RocketMQListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RocketMQMessageListener(
        topic = TopicConstants.TELEMETRY_RAW_TOPIC,
        consumerGroup = "processor-consumer-group"
)
public class TelemetryRawDataConsumer implements RocketMQListener<String> {

    @Autowired
    private DataProcessService dataProcessService;

    @Override
    public void onMessage(String message) {
        log.info("接收到原始遥测数据消息: {}", message);
        try {
            JSONObject rawData = JSON.parseObject(message);
            if (rawData != null) {
                String stationCode = rawData.getString("stationCode");
                String satelliteId = rawData.getString("satelliteId");
                String dataType = rawData.getString("dataType");
                String payload = rawData.getString("payload");
                dataProcessService.processTelemetryData(stationCode, satelliteId, dataType, payload);
                log.info("原始遥测数据处理完成，站点: {}, 卫星: {}", stationCode, satelliteId);
            } else {
                log.warn("原始遥测数据解析失败，消息内容为空");
            }
        } catch (Exception e) {
            log.error("处理原始遥测数据消息失败", e);
        }
    }
}
