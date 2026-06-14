package com.crossborder.repository;

import com.crossborder.entity.SettlementRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SettlementRecordRepository extends JpaRepository<SettlementRecord, Long> {
    Optional<SettlementRecord> findBySettlementNo(String settlementNo);
    List<SettlementRecord> findByOrderNo(String orderNo);
    List<SettlementRecord> findByStatus(String status);
}
