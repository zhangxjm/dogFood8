package com.satellite.monitor.trace;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication(scanBasePackages = {"com.satellite.monitor"},
        exclude = {io.seata.spring.boot.autoconfigure.SeataAutoConfiguration.class})
@EnableDiscoveryClient
public class TraceApplication {

    public static void main(String[] args) {
        SpringApplication.run(TraceApplication.class, args);
    }
}
