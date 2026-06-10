package com.satellite.monitor.diagnosis.consumer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.FaultAlert;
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
        topic = "${diagnosis.topics.attitude:ATTITUDE_DATA_TOPIC}",
        consumerGroup = "diagnosis-attitude-consumer-group"
)
public class AttitudeDataConsumer implements RocketMQListener<String> {

    @Autowired
    private FaultDiagnosisService faultDiagnosisService;

    @Override
    public void onMessage(String message) {
        try {
            log.info("接收到姿态数据消息: {}", message);
            AttitudeData data = JSON.parseObject(message, AttitudeData.class);
            List<FaultAlert> alerts = faultDiagnosisService.diagnoseAttitudeData(data);
            if (!alerts.isEmpty()) {
                log.warn("姿态数据诊断检测到 {} 个异常", alerts.size());
            }
        } catch (Exception e) {
            log.error("姿态数据消息处理失败", e);
        }
    }
}
