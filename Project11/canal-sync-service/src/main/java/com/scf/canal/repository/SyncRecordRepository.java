package com.scf.canal.repository;

import com.scf.canal.entity.SyncRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SyncRecordRepository extends JpaRepository<SyncRecord, Long> {

    List<SyncRecord> findByTableNameOrderByCreateTimeDesc(String tableName);

    List<SyncRecord> findBySyncStatus(String syncStatus);
}
