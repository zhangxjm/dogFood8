package com.scf.distributor;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.EnableEurekaClient;

@SpringBootApplication
@EnableEurekaClient
public class DistributorApplication {
    public static void main(String[] args) {
        SpringApplication.run(DistributorApplication.class, args);
    }
}
