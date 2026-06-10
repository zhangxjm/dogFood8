package com.satellite.monitor.diagnosis.consumer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.common.entity.FaultAlert;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.diagnosis.service.FaultDiagnosisService;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.annotation.RocketMQMessageListener;
import org.apache.rocketmq.spring.core.RocketMQListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RocketMQMessageListener(
        topic = "${diagnosis.topics.orbit:ORBIT_DATA_TOPIC}",
        consumerGroup = "diagnosis-orbit-consumer-group"
)
public class OrbitDataConsumer implements RocketMQListener<String> {

    @Autowired
    private FaultDiagnosisService faultDiagnosisService;

    @Override
    public void onMessage(String message) {
        try {
            log.info("接收到轨道数据消息: {}", message);
            OrbitData data = JSON.parseObject(message, OrbitData.class);
            List<FaultAlert> alerts = faultDiagnosisService.diagnoseOrbitData(data);
            if (!alerts.isEmpty()) {
                log.warn("轨道数据诊断检测到 {} 个异常", alerts.size());
            }
        } catch (Exception e) {
            log.error("轨道数据消息处理失败", e);
        }
    }
}
