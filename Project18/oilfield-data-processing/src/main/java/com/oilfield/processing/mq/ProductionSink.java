package com.oilfield.processing.mq;

import com.oilfield.common.constant.RabbitMQConstants;
import org.springframework.cloud.stream.annotation.Input;
import org.springframework.messaging.SubscribableChannel;

public interface ProductionSink {
    @Input(RabbitMQConstants.INPUT_PRODUCTION)
    SubscribableChannel productionInput();
}
