package com.scf.asset.service;

import com.scf.asset.entity.AssetRight;
import com.scf.asset.entity.FinancingRecord;
import com.scf.asset.entity.PledgeRecord;
import com.scf.asset.repository.AssetRightRepository;
import com.scf.asset.repository.FinancingRecordRepository;
import com.scf.asset.repository.PledgeRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class AssetRightService {

    @Autowired
    private AssetRightRepository assetRightRepository;

    @Autowired
    private PledgeRecordRepository pledgeRecordRepository;

    @Autowired
    private FinancingRecordRepository financingRecordRepository;

    public AssetRight save(AssetRight assetRight) {
        return assetRightRepository.save(assetRight);
    }

    public Optional<AssetRight> findById(Long id) {
        return assetRightRepository.findById(id);
    }

    public List<AssetRight> findByEnterpriseId(Long enterpriseId) {
        return assetRightRepository.findByEnterpriseId(enterpriseId);
    }

    public List<AssetRight> findByStatus(String status) {
        return assetRightRepository.findByStatus(status);
    }

    public List<AssetRight> findAll() {
        return assetRightRepository.findAll();
    }

    public AssetRight confirmRight(Long id) {
        Optional<AssetRight> optional = assetRightRepository.findById(id);
        if (optional.isPresent()) {
            AssetRight assetRight = optional.get();
            assetRight.setStatus("CONFIRMED");
            assetRight.setConfirmationDate(LocalDate.now());
            return assetRightRepository.save(assetRight);
        }
        return null;
    }

    public AssetRight pledge(Long id, PledgeRecord pledge) {
        Optional<AssetRight> optional = assetRightRepository.findById(id);
        if (optional.isPresent()) {
            AssetRight assetRight = optional.get();
            assetRight.setStatus("PLEDGED");
            assetRight.setPledgeDate(LocalDate.now());

            pledge.setPledgeNo("PLG" + System.currentTimeMillis());
            pledge.setAssetRightId(id);
            pledge.setPledgeStatus("ACTIVE");
            pledge.setPledgeDate(LocalDate.now());
            pledgeRecordRepository.save(pledge);

            return assetRightRepository.save(assetRight);
        }
        return null;
    }

    public AssetRight financing(Long id, FinancingRecord record) {
        Optional<AssetRight> optional = assetRightRepository.findById(id);
        if (optional.isPresent()) {
            AssetRight assetRight = optional.get();
            assetRight.setStatus("FINANCING");
            assetRight.setFinancingDate(LocalDate.now());

            record.setFinancingNo("FNC" + System.currentTimeMillis());
            record.setAssetRightId(id);
            record.setFinancingStatus("APPROVED");
            record.setDisburseDate(LocalDate.now());
            record.setDueDate(LocalDate.now().plusDays(record.getFinancingPeriod()));

            BigDecimal repaymentAmount = record.getFinancingAmount()
                    .multiply(BigDecimal.ONE.add(record.getFinancingRate()
                            .divide(new BigDecimal("100"), 10, RoundingMode.HALF_UP)
                            .multiply(new BigDecimal(record.getFinancingPeriod()))
                            .divide(new BigDecimal("365"), 10, RoundingMode.HALF_UP)))
                    .setScale(2, RoundingMode.HALF_UP);
            record.setRepaymentAmount(repaymentAmount);

            financingRecordRepository.save(record);

            return assetRightRepository.save(assetRight);
        }
        return null;
    }

    public AssetRight release(Long id) {
        Optional<AssetRight> optional = assetRightRepository.findById(id);
        if (optional.isPresent()) {
            AssetRight assetRight = optional.get();
            assetRight.setStatus("RELEASED");
            assetRight.setReleaseDate(LocalDate.now());
            return assetRightRepository.save(assetRight);
        }
        return null;
    }
}
