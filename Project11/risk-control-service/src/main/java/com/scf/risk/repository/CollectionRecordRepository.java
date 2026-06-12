package com.scf.risk.repository;

import com.scf.risk.entity.CollectionRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CollectionRecordRepository extends JpaRepository<CollectionRecord, Long> {

    List<CollectionRecord> findByApplicationId(Long applicationId);

    List<CollectionRecord> findByCollectionStatus(String status);
}
