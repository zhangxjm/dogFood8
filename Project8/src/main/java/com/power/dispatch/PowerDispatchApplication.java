package com.power.dispatch;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import java.io.File;

@SpringBootApplication
@MapperScan("com.power.dispatch.mapper")
@EnableAsync
@EnableScheduling
public class PowerDispatchApplication {
    public static void main(String[] args) {
        File dataDir = new File("data");
        if (!dataDir.exists()) {
            dataDir.mkdirs();
            System.out.println("[INIT] Created data directory: " + dataDir.getAbsolutePath());
        }
        SpringApplication.run(PowerDispatchApplication.class, args);
        System.out.println("========================================");
        System.out.println("  Power Dispatch System Started!");
        System.out.println("  API: http://localhost:8080/api");
        System.out.println("  UI:  http://localhost:8080/index.html");
        System.out.println("========================================");
    }
}
