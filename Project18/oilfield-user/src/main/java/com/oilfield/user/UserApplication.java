package com.oilfield.user;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.EnableEurekaClient;
import java.io.File;

@EnableEurekaClient
@SpringBootApplication(scanBasePackages = {"com.oilfield"})
@MapperScan("com.oilfield.user.mapper")
public class UserApplication {
    public static void main(String[] args) {
        File dataDir = new File("data");
        if (!dataDir.exists()) {
            dataDir.mkdirs();
        }
        SpringApplication.run(UserApplication.class, args);
    }
}
