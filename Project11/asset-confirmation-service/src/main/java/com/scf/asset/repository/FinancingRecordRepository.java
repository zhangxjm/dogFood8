package com.scf.asset.repository;

import com.scf.asset.entity.FinancingRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FinancingRecordRepository extends JpaRepository<FinancingRecord, Long> {

    List<FinancingRecord> findByApplicantId(Long applicantId);

    List<FinancingRecord> findByFinancingStatus(String financingStatus);
}
