package com.scf.asset.service;

import com.scf.asset.entity.PledgeRecord;
import com.scf.asset.repository.PledgeRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class PledgeRecordService {

    @Autowired
    private PledgeRecordRepository pledgeRecordRepository;

    public PledgeRecord save(PledgeRecord pledgeRecord) {
        return pledgeRecordRepository.save(pledgeRecord);
    }

    public Optional<PledgeRecord> findById(Long id) {
        return pledgeRecordRepository.findById(id);
    }

    public List<PledgeRecord> findByAssetRightId(Long assetRightId) {
        return pledgeRecordRepository.findByAssetRightId(assetRightId);
    }

    public List<PledgeRecord> findByPledgeStatus(String pledgeStatus) {
        return pledgeRecordRepository.findByPledgeStatus(pledgeStatus);
    }

    public PledgeRecord release(Long id) {
        Optional<PledgeRecord> optional = pledgeRecordRepository.findById(id);
        if (optional.isPresent()) {
            PledgeRecord pledgeRecord = optional.get();
            pledgeRecord.setPledgeStatus("RELEASED");
            pledgeRecord.setReleaseDate(LocalDate.now());
            return pledgeRecordRepository.save(pledgeRecord);
        }
        return null;
    }
}
