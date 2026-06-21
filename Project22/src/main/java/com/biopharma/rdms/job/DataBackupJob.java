package com.biopharma.rdms.job;

import org.quartz.JobExecutionContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.quartz.QuartzJobBean;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Component
public class DataBackupJob extends QuartzJobBean {

    private static final Logger logger = LoggerFactory.getLogger(DataBackupJob.class);

    private static final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @Override
    protected void executeInternal(JobExecutionContext context) {
        logger.info("========== 数据备份定时任务开始执行 ==========");
        String startTime = LocalDateTime.now().format(formatter);
        logger.info("备份开始时间: {}", startTime);

        try {
            simulateBackup("reagent");
            simulateBackup("clinical_data");
            simulateBackup("experiment");
            simulateBackup("experiment_data");
            simulateBackup("experiment_task");
            simulateBackup("experiment_workflow");
            simulateBackup("data_trace");
            simulateBackup("drug");
            simulateBackup("user");
            simulateBackup("team");

            String endTime = LocalDateTime.now().format(formatter);
            logger.info("备份结束时间: {}", endTime);
            logger.info("========== 数据备份定时任务执行完成 ==========");
        } catch (Exception e) {
            logger.error("数据备份定时任务执行异常", e);
        }
    }

    private void simulateBackup(String tableName) {
        long recordCount = 100 + (long) (Math.random() * 5000);
        String backupFileName = "backup_" + tableName + "_" +
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".sql";

        logger.info("正在备份表[{}], 预计记录数: {}, 备份文件: {}", tableName, recordCount, backupFileName);

        try {
            Thread.sleep(50 + (long) (Math.random() * 200));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        logger.info("表[{}]备份完成", tableName);
    }
}
