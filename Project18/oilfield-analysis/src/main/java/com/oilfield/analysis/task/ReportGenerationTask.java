package com.oilfield.analysis.task;

import com.oilfield.analysis.service.AnalysisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDate;

@Component
public class ReportGenerationTask {
    @Autowired
    private AnalysisService analysisService;

    @Scheduled(cron = "0 0 2 * * ?")
    public void generateDailyReport() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        analysisService.generateDailyReport(yesterday);
    }
}
