package com.power.dispatch.controller;

import com.power.dispatch.common.Result;
import com.power.dispatch.service.DataInitializeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/init")
public class InitController {

    @Autowired
    private DataInitializeService dataInitializeService;

    @PostMapping("/basic-data")
    public Result<String> initBasicData() {
        try {
            dataInitializeService.initializeBasicData();
            return Result.success("数据初始化成功");
        } catch (Exception e) {
            return Result.error("数据初始化失败: " + e.getMessage());
        }
    }
}
