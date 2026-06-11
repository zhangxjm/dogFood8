package com.satellite.monitor.diagnosis;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication(scanBasePackages = {"com.satellite.monitor"},
        exclude = {io.seata.spring.boot.autoconfigure.SeataAutoConfiguration.class})
@EnableDiscoveryClient
@MapperScan("com.satellite.monitor.diagnosis.mapper")
public class DiagnosisApplication {

    public static void main(String[] args) {
        SpringApplication.run(DiagnosisApplication.class, args);
    }
}
