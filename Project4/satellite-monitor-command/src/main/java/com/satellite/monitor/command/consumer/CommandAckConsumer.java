package com.satellite.monitor.command.consumer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.command.constant.CommandTopicConstants;
import com.satellite.monitor.command.dto.CommandAckDTO;
import com.satellite.monitor.command.service.CommandService;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.annotation.RocketMQMessageListener;
import org.apache.rocketmq.spring.core.RocketMQListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RocketMQMessageListener(
        topic = CommandTopicConstants.COMMAND_ACK_TOPIC,
        consumerGroup = "command-ack-consumer-group"
)
public class CommandAckConsumer implements RocketMQListener<String> {

    @Autowired
    private CommandService commandService;

    @Override
    public void onMessage(String message) {
        try {
            log.info("接收到指令回执消息: {}", message);
            CommandAckDTO ackDTO = JSON.parseObject(message, CommandAckDTO.class);
            boolean success = commandService.processCommandAck(ackDTO);
            if (success) {
                log.info("指令回执处理成功, 指令ID: {}", ackDTO.getCommandId());
            } else {
                log.warn("指令回执处理失败, 指令ID: {}", ackDTO.getCommandId());
            }
        } catch (Exception e) {
            log.error("处理指令回执消息异常", e);
        }
    }
}
