package com.power.dispatch.listener;

import com.power.dispatch.service.DataInitializeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.stereotype.Component;

import java.io.File;

@Component
public class ApplicationStartupListener implements ApplicationListener<ApplicationReadyEvent> {

    @Autowired
    private DataInitializeService dataInitializeService;

    @Override
    public void onApplicationEvent(ApplicationReadyEvent event) {
        File dataDir = new File("./data");
        if (!dataDir.exists()) {
            dataDir.mkdirs();
        }
        try {
            dataInitializeService.initializeBasicData();
            System.out.println("[INFO] Basic data initialization completed.");
        } catch (Exception e) {
            System.err.println("[WARN] Data initialization failed: " + e.getMessage());
        }
    }
}
