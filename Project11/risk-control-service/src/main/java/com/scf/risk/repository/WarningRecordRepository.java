package com.scf.risk.repository;

import com.scf.risk.entity.WarningRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WarningRecordRepository extends JpaRepository<WarningRecord, Long> {

    List<WarningRecord> findByStatus(String status);

    List<WarningRecord> findByEntityIdAndEntityType(Long entityId, String entityType);
}
