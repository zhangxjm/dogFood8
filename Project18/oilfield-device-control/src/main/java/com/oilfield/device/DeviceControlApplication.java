package com.oilfield.device;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.EnableEurekaClient;
import java.io.File;

@EnableEurekaClient
@SpringBootApplication(scanBasePackages = {"com.oilfield"})
@MapperScan("com.oilfield.device.mapper")
public class DeviceControlApplication {
    public static void main(String[] args) {
        File dataDir = new File("data");
        if (!dataDir.exists()) {
            dataDir.mkdirs();
        }
        SpringApplication.run(DeviceControlApplication.class, args);
    }
}
