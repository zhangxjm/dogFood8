package com.satellite.monitor.collection.producer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.collection.entity.TelemetryRawData;
import com.satellite.monitor.common.constant.TopicConstants;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.core.RocketMQTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.Message;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
public class TelemetryMqProducer {

    @Autowired
    private RocketMQTemplate rocketMQTemplate;

    public void sendRawData(TelemetryRawData data) {
        try {
            String json = JSON.toJSONString(data);
            Message<String> message = MessageBuilder.withPayload(json).build();
            rocketMQTemplate.send(TopicConstants.TELEMETRY_RAW_TOPIC, message);
            log.debug("Send telemetry raw data to MQ success, stationCode: {}", data.getStationCode());
        } catch (Exception e) {
            log.error("Send telemetry raw data to MQ failed, stationCode: {}", data.getStationCode(), e);
        }
    }

    public void sendRawDataBatch(List<TelemetryRawData> dataList) {
        try {
            for (TelemetryRawData data : dataList) {
                String json = JSON.toJSONString(data);
                Message<String> message = MessageBuilder.withPayload(json).build();
                rocketMQTemplate.sendOneWay(TopicConstants.TELEMETRY_RAW_TOPIC, message);
            }
            log.debug("Send telemetry raw data batch to MQ success, size: {}", dataList.size());
        } catch (Exception e) {
            log.error("Send telemetry raw data batch to MQ failed, size: {}", dataList.size(), e);
        }
    }
}
