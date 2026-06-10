package com.satellite.monitor.diagnosis.producer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.common.entity.FaultAlert;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.core.RocketMQTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class FaultAlertProducer {

    @Autowired
    private RocketMQTemplate rocketMQTemplate;

    @Value("${diagnosis.topics.fault-alert:FAULT_ALERT_TOPIC}")
    private String faultAlertTopic;

    public void sendFaultAlert(FaultAlert faultAlert) {
        try {
            String message = JSON.toJSONString(faultAlert);
            rocketMQTemplate.send(faultAlertTopic, MessageBuilder.withPayload(message).build());
            log.info("故障告警消息发送成功, 告警ID: {}, 卫星ID: {}, 故障级别: {}", 
                    faultAlert.getId(), faultAlert.getSatelliteId(), faultAlert.getFaultLevel());
        } catch (Exception e) {
            log.error("故障告警消息发送失败, 告警ID: {}", faultAlert.getId(), e);
        }
    }
}
