package com.satellite.monitor.trace.consumer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.common.constant.TopicConstants;
import com.satellite.monitor.trace.entity.TracePayloadData;
import com.satellite.monitor.trace.service.TraceService;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.annotation.RocketMQMessageListener;
import org.apache.rocketmq.spring.core.RocketMQListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RocketMQMessageListener(
        topic = TopicConstants.PAYLOAD_DATA_TOPIC,
        consumerGroup = "trace-payload-consumer"
)
public class PayloadDataConsumer implements RocketMQListener<String> {

    @Autowired
    private TraceService traceService;

    @Override
    public void onMessage(String message) {
        log.info("接收到载荷数据: {}", message);
        try {
            TracePayloadData data = JSON.parseObject(message, TracePayloadData.class);
            traceService.savePayloadData(data);
        } catch (Exception e) {
            log.error("处理载荷数据失败: {}", message, e);
        }
    }
}
