package com.scf.asset.service;

import com.scf.asset.entity.FinancingRecord;
import com.scf.asset.repository.FinancingRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class FinancingRecordService {

    @Autowired
    private FinancingRecordRepository financingRecordRepository;

    public FinancingRecord save(FinancingRecord financingRecord) {
        return financingRecordRepository.save(financingRecord);
    }

    public Optional<FinancingRecord> findById(Long id) {
        return financingRecordRepository.findById(id);
    }

    public List<FinancingRecord> findByApplicantId(Long applicantId) {
        return financingRecordRepository.findByApplicantId(applicantId);
    }

    public List<FinancingRecord> findByFinancingStatus(String financingStatus) {
        return financingRecordRepository.findByFinancingStatus(financingStatus);
    }

    public List<FinancingRecord> findAll() {
        return financingRecordRepository.findAll();
    }

    public FinancingRecord disburse(Long id) {
        Optional<FinancingRecord> optional = financingRecordRepository.findById(id);
        if (optional.isPresent()) {
            FinancingRecord record = optional.get();
            record.setFinancingStatus("DISBURSED");
            record.setDisburseDate(LocalDate.now());
            return financingRecordRepository.save(record);
        }
        return null;
    }

    public FinancingRecord repay(Long id, BigDecimal amount) {
        Optional<FinancingRecord> optional = financingRecordRepository.findById(id);
        if (optional.isPresent()) {
            FinancingRecord record = optional.get();
            if (amount.compareTo(record.getRepaymentAmount()) >= 0) {
                record.setFinancingStatus("COMPLETED");
            } else {
                record.setFinancingStatus("REPAYING");
            }
            return financingRecordRepository.save(record);
        }
        return null;
    }
}
