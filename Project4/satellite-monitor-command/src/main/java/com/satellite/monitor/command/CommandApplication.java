package com.satellite.monitor.command;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = {"com.satellite.monitor"},
        exclude = {io.seata.spring.boot.autoconfigure.SeataAutoConfiguration.class})
@EnableDiscoveryClient
@EnableScheduling
@MapperScan("com.satellite.monitor.command.mapper")
public class CommandApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommandApplication.class, args);
    }
}
