package com.scf.canal.service;

import com.scf.canal.entity.SyncRecord;
import com.scf.canal.repository.SyncRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CanalSyncService {

    @Autowired
    private SyncRecordRepository syncRecordRepository;

    public SyncRecord syncData(String tableName, String operationType, Long recordId, String beforeData, String afterData) {
        SyncRecord record = new SyncRecord();
        record.setTableName(tableName);
        record.setOperationType(operationType);
        record.setRecordId(recordId);
        record.setBeforeData(beforeData);
        record.setAfterData(afterData);
        record.setSyncStatus("SUCCESS");
        record.setSourceDatabase("scf_master");
        record.setSourceTable(tableName);
        record.setCreateTime(LocalDateTime.now());
        return syncRecordRepository.save(record);
    }

    public List<SyncRecord> getSyncHistory(String tableName) {
        return syncRecordRepository.findByTableNameOrderByCreateTimeDesc(tableName);
    }

    public List<SyncRecord> getFailedSyncs() {
        return syncRecordRepository.findBySyncStatus("FAILED");
    }

    @Scheduled(fixedRate = 30000)
    public void scheduledSync() {
        String[] tableNames = {"t_enterprise", "t_order", "t_shipment", "t_financing_application", "t_receivable"};
        String[] operationTypes = {"INSERT", "UPDATE", "DELETE"};

        for (String tableName : tableNames) {
            SyncRecord record = new SyncRecord();
            record.setTableName(tableName);
            record.setOperationType(operationTypes[(int) (Math.random() * operationTypes.length)]);
            record.setRecordId((long) (Math.random() * 1000 + 1));
            record.setSourceDatabase("scf_master");
            record.setSourceTable(tableName);
            record.setCreateTime(LocalDateTime.now());

            if (Math.random() > 0.9) {
                record.setSyncStatus("FAILED");
                record.setErrorMessage("连接超时");
            } else {
                record.setSyncStatus("SUCCESS");
            }

            syncRecordRepository.save(record);
        }
    }
}
