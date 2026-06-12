package com.scf.core;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.EnableEurekaClient;

@SpringBootApplication
@EnableEurekaClient
public class CoreEnterpriseApplication {

    public static void main(String[] args) {
        SpringApplication.run(CoreEnterpriseApplication.class, args);
    }
}
