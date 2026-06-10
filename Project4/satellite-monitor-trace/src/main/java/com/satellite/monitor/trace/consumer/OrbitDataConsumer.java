package com.satellite.monitor.trace.consumer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.common.constant.TopicConstants;
import com.satellite.monitor.trace.entity.TraceOrbitData;
import com.satellite.monitor.trace.service.TraceService;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.annotation.RocketMQMessageListener;
import org.apache.rocketmq.spring.core.RocketMQListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RocketMQMessageListener(
        topic = TopicConstants.ORBIT_DATA_TOPIC,
        consumerGroup = "trace-orbit-consumer"
)
public class OrbitDataConsumer implements RocketMQListener<String> {

    @Autowired
    private TraceService traceService;

    @Override
    public void onMessage(String message) {
        log.info("接收到轨道数据: {}", message);
        try {
            TraceOrbitData data = JSON.parseObject(message, TraceOrbitData.class);
            traceService.saveOrbitData(data);
        } catch (Exception e) {
            log.error("处理轨道数据失败: {}", message, e);
        }
    }
}
