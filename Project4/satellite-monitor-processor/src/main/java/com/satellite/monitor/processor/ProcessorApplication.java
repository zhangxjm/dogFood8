package com.satellite.monitor.processor;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication(scanBasePackages = {"com.satellite.monitor"},
        exclude = {io.seata.spring.boot.autoconfigure.SeataAutoConfiguration.class})
@EnableDiscoveryClient
@MapperScan("com.satellite.monitor.processor.mapper")
public class ProcessorApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProcessorApplication.class, args);
    }
}
