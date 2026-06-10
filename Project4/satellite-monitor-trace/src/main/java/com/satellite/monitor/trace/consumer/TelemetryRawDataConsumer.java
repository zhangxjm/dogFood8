package com.satellite.monitor.trace.consumer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.common.constant.TopicConstants;
import com.satellite.monitor.trace.entity.*;
import com.satellite.monitor.trace.service.TraceService;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.annotation.RocketMQMessageListener;
import org.apache.rocketmq.spring.core.RocketMQListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RocketMQMessageListener(
        topic = TopicConstants.TELEMETRY_RAW_TOPIC,
        consumerGroup = "trace-telemetry-consumer"
)
public class TelemetryRawDataConsumer implements RocketMQListener<String> {

    @Autowired
    private TraceService traceService;

    @Override
    public void onMessage(String message) {
        log.info("接收到原始遥测数据: {}", message);
        try {
            TraceTelemetryData data = JSON.parseObject(message, TraceTelemetryData.class);
            traceService.saveTelemetryData(data);
        } catch (Exception e) {
            log.error("处理原始遥测数据失败: {}", message, e);
        }
    }
}
