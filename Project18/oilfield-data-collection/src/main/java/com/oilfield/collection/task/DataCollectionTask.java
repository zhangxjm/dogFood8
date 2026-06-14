package com.oilfield.collection.task;

import com.oilfield.collection.mq.ProductionDataSender;
import com.oilfield.common.dto.ProductionDataDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
public class DataCollectionTask {
    @Value("${data.collection.enabled:true}")
    private boolean enabled;

    @Autowired
    private ProductionDataSender productionDataSender;

    private static final String[] WELL_NOS = {"YJ-001", "YJ-002", "YJ-003", "YJ-004", "YJ-005", "YJ-006", "YJ-007", "YJ-008"};
    private static final Long[] WELL_IDS = {1L, 2L, 3L, 4L, 5L, 6L, 7L, 8L};
    private final Random random = new Random();

    @Scheduled(fixedRateString = "${data.collection.interval:5000}")
    public void collectData() {
        if (!enabled) {
            return;
        }
        List<ProductionDataDTO> dataList = generateMockData();
        for (ProductionDataDTO data : dataList) {
            productionDataSender.send(data);
        }
    }

    private List<ProductionDataDTO> generateMockData() {
        List<ProductionDataDTO> list = new ArrayList<>();
        for (int i = 0; i < WELL_NOS.length; i++) {
            ProductionDataDTO data = new ProductionDataDTO();
            data.setWellId(WELL_IDS[i]);
            data.setWellNo(WELL_NOS[i]);
            data.setPressure(15 + random.nextDouble() * 20);
            data.setFlow(50 + random.nextDouble() * 100);
            data.setTemperature(40 + random.nextDouble() * 30);
            data.setDailyProduction(10 + random.nextDouble() * 50);
            data.setCollectTime(LocalDateTime.now());
            
            if (random.nextInt(100) < 5) {
                data.setPressure(38 + random.nextDouble() * 10);
                data.setTemperature(75 + random.nextDouble() * 15);
            }
            list.add(data);
        }
        return list;
    }
}
