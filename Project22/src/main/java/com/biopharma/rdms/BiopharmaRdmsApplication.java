package com.biopharma.rdms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BiopharmaRdmsApplication {

    public static void main(String[] args) {
        SpringApplication.run(BiopharmaRdmsApplication.class, args);
    }
}
