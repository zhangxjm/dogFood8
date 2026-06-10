package com.satellite.monitor.trace.consumer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.common.constant.TopicConstants;
import com.satellite.monitor.trace.entity.TraceCommandRecord;
import com.satellite.monitor.trace.service.TraceService;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.annotation.RocketMQMessageListener;
import org.apache.rocketmq.spring.core.RocketMQListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RocketMQMessageListener(
        topic = TopicConstants.COMMAND_TOPIC,
        consumerGroup = "trace-command-consumer"
)
public class CommandRecordConsumer implements RocketMQListener<String> {

    @Autowired
    private TraceService traceService;

    @Override
    public void onMessage(String message) {
        log.info("接收到指令记录数据: {}", message);
        try {
            TraceCommandRecord data = JSON.parseObject(message, TraceCommandRecord.class);
            traceService.saveCommandRecord(data);
        } catch (Exception e) {
            log.error("处理指令记录数据失败: {}", message, e);
        }
    }
}
