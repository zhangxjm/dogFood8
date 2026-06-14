package com.oilfield.collection.mq;

import com.alibaba.fastjson2.JSON;
import com.oilfield.common.constant.RabbitMQConstants;
import com.oilfield.common.dto.ProductionDataDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.stream.annotation.EnableBinding;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Component;

@Component
@EnableBinding(ProductionSource.class)
public class ProductionDataSender {
    @Autowired
    private ProductionSource productionSource;

    public void send(ProductionDataDTO data) {
        String json = JSON.toJSONString(data);
        productionSource.productionOutput().send(
                MessageBuilder.withPayload(json)
                        .setHeader("contentType", "application/json")
                        .build()
        );
    }
}
