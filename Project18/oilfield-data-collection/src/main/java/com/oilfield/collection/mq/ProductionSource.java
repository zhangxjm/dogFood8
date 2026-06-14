package com.oilfield.collection.mq;

import com.oilfield.common.constant.RabbitMQConstants;
import org.springframework.cloud.stream.annotation.Output;
import org.springframework.messaging.MessageChannel;

public interface ProductionSource {
    @Output(RabbitMQConstants.OUTPUT_PRODUCTION)
    MessageChannel productionOutput();
}
