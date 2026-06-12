package com.scf.asset.repository;

import com.scf.asset.entity.PledgeRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PledgeRecordRepository extends JpaRepository<PledgeRecord, Long> {

    List<PledgeRecord> findByAssetRightId(Long assetRightId);

    List<PledgeRecord> findByPledgeStatus(String pledgeStatus);
}
