package com.satellite.monitor.processor.producer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.common.constant.TopicConstants;
import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.entity.PayloadData;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.core.RocketMQTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.Message;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
public class ProcessedDataMqProducer {

    @Autowired
    private RocketMQTemplate rocketMQTemplate;

    public void sendAttitudeData(AttitudeData data) {
        try {
            String json = JSON.toJSONString(data);
            Message<String> message = MessageBuilder.withPayload(json).build();
            rocketMQTemplate.send(TopicConstants.ATTITUDE_DATA_TOPIC, message);
            log.debug("发送卫星姿态数据成功，卫星ID: {}", data.getSatelliteId());
        } catch (Exception e) {
            log.error("发送卫星姿态数据失败，卫星ID: {}", data.getSatelliteId(), e);
        }
    }

    public void sendOrbitData(OrbitData data) {
        try {
            String json = JSON.toJSONString(data);
            Message<String> message = MessageBuilder.withPayload(json).build();
            rocketMQTemplate.send(TopicConstants.ORBIT_DATA_TOPIC, message);
            log.debug("发送卫星轨道数据成功，卫星ID: {}", data.getSatelliteId());
        } catch (Exception e) {
            log.error("发送卫星轨道数据失败，卫星ID: {}", data.getSatelliteId(), e);
        }
    }

    public void sendPayloadData(PayloadData data) {
        try {
            String json = JSON.toJSONString(data);
            Message<String> message = MessageBuilder.withPayload(json).build();
            rocketMQTemplate.send(TopicConstants.PAYLOAD_DATA_TOPIC, message);
            log.debug("发送卫星载荷数据成功，卫星ID: {}", data.getSatelliteId());
        } catch (Exception e) {
            log.error("发送卫星载荷数据失败，卫星ID: {}", data.getSatelliteId(), e);
        }
    }

    public void sendDiagnosisInput(AttitudeData attitude, OrbitData orbit, PayloadData payload) {
        try {
            Map<String, Object> diagnosisInput = new HashMap<>();
            diagnosisInput.put("attitudeData", attitude);
            diagnosisInput.put("orbitData", orbit);
            diagnosisInput.put("payloadData", payload);
            diagnosisInput.put("satelliteId", attitude != null ? attitude.getSatelliteId() :
                    (orbit != null ? orbit.getSatelliteId() :
                            (payload != null ? payload.getSatelliteId() : null)));
            diagnosisInput.put("processTime", System.currentTimeMillis());
            String json = JSON.toJSONString(diagnosisInput);
            Message<String> message = MessageBuilder.withPayload(json).build();
            rocketMQTemplate.send(TopicConstants.DIAGNOSIS_INPUT_TOPIC, message);
            log.debug("发送故障诊断输入数据成功");
        } catch (Exception e) {
            log.error("发送故障诊断输入数据失败", e);
        }
    }
}
