package com.oilfield.collection.controller;

import com.oilfield.collection.mq.ProductionDataSender;
import com.oilfield.common.dto.ProductionDataDTO;
import com.oilfield.common.result.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/collection")
public class DataCollectionController {
    @Autowired
    private ProductionDataSender productionDataSender;

    @PostMapping("/send")
    public Result<String> sendData(@RequestBody ProductionDataDTO data) {
        productionDataSender.send(data);
        return Result.success("Data sent successfully");
    }

    @GetMapping("/status")
    public Result<String> getStatus() {
        return Result.success("Data collection service is running");
    }
}
