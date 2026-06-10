package com.satellite.monitor.command.producer;

import com.alibaba.fastjson.JSON;
import com.satellite.monitor.command.constant.CommandTopicConstants;
import com.satellite.monitor.command.entity.CommandRecord;
import com.satellite.monitor.common.utils.AESUtil;
import lombok.extern.slf4j.Slf4j;
import org.apache.rocketmq.spring.core.RocketMQTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.Message;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class CommandMqProducer {

    @Autowired
    private RocketMQTemplate rocketMQTemplate;

    public boolean sendCommand(CommandRecord record) {
        try {
            String commandJson = JSON.toJSONString(record);
            String encryptedContent = AESUtil.encrypt(commandJson);
            log.info("指令内容已AES加密, 指令ID: {}", record.getId());

            Message<String> message = MessageBuilder.withPayload(encryptedContent).build();
            rocketMQTemplate.syncSend(CommandTopicConstants.COMMAND_TOPIC, message);
            log.info("指令发送至MQ成功, 指令ID: {}, 指令编码: {}", record.getId(), record.getCommandCode());
            return true;
        } catch (Exception e) {
            log.error("指令发送至MQ失败, 指令ID: {}, 指令编码: {}", record.getId(), record.getCommandCode(), e);
            return false;
        }
    }
}
