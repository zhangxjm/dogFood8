package com.biopharma.rdms.job;

import com.biopharma.rdms.entity.Experiment;
import com.biopharma.rdms.service.ExperimentService;
import org.quartz.JobExecutionContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.quartz.QuartzJobBean;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Component
public class ExperimentMonitorJob extends QuartzJobBean {

    private static final Logger logger = LoggerFactory.getLogger(ExperimentMonitorJob.class);

    @Autowired
    private ExperimentService experimentService;

    private final Random random = new Random();

    @Override
    protected void executeInternal(JobExecutionContext context) {
        logger.info("========== 实验监测定时任务开始执行 ==========");
        logger.info("执行时间: {}", LocalDateTime.now());

        try {
            List<Experiment> experiments = experimentService.list();
            logger.info("当前共有 {} 个实验", experiments.size());

            for (Experiment experiment : experiments) {
                if (!"已完成".equals(experiment.getStatus())) {
                    simulateCollectData(experiment);
                }
            }

            logger.info("========== 实验监测定时任务执行完成 ==========");
        } catch (Exception e) {
            logger.error("实验监测定时任务执行异常", e);
        }
    }

    private void simulateCollectData(Experiment experiment) {
        double temperature = 20 + random.nextDouble() * 15;
        double humidity = 40 + random.nextDouble() * 30;
        double pressure = 101 + random.nextDouble() * 2;

        logger.info("采集实验[{} - {}]数据 - 温度: {}°C, 湿度: {}%, 气压: {}kPa",
                experiment.getId(),
                experiment.getName(),
                String.format("%.2f", temperature),
                String.format("%.2f", humidity),
                String.format("%.2f", pressure));

        if (random.nextInt(100) < 5) {
            logger.warn("实验[{} - {}]检测到异常数据，请注意检查！", experiment.getId(), experiment.getName());
        }
    }
}
