package com.scf.asset;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.EnableEurekaClient;

@SpringBootApplication
@EnableEurekaClient
public class AssetConfirmationApplication {

    public static void main(String[] args) {
        SpringApplication.run(AssetConfirmationApplication.class, args);
    }
}
