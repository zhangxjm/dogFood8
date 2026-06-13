package com.scf.risk.service;

import com.scf.risk.entity.WarningRecord;
import com.scf.risk.entity.WarningRule;
import com.scf.risk.repository.WarningRecordRepository;
import com.scf.risk.repository.WarningRuleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class WarningService {

    @Autowired
    private WarningRuleRepository warningRuleRepository;

    @Autowired
    private WarningRecordRepository warningRecordRepository;

    public List<WarningRecord> checkWarnings() {
        List<WarningRule> enabledRules = warningRuleRepository.findByEnabled(1);
        List<WarningRecord> triggeredRecords = new ArrayList<>();

        for (WarningRule rule : enabledRules) {
            if (Math.random() > 0.7) {
                WarningRecord record = new WarningRecord();
                record.setWarningNo("WN" + System.currentTimeMillis());
                record.setRuleId(rule.getId());
                record.setEntityType("ENTERPRISE");
                record.setEntityId((long) (Math.random() * 10 + 1));
                record.setEntityName("模拟企业" + record.getEntityId());
                record.setWarningLevel(rule.getRiskLevel());
                record.setWarningMessage("触发预警规则: " + rule.getRuleName());
                record.setStatus("ACTIVE");
                record.setCreateTime(LocalDateTime.now());

                warningRecordRepository.save(record);
                triggeredRecords.add(record);
            }
        }

        return triggeredRecords;
    }

    public WarningRecord resolveWarning(Long id, Long resolverId) {
        WarningRecord record = warningRecordRepository.findById(id).orElse(null);
        if (record != null) {
            record.setStatus("RESIVED");
            record.setResolverId(resolverId);
            record.setResolveTime(LocalDateTime.now());
            return warningRecordRepository.save(record);
        }
        return null;
    }

    public List<WarningRecord> findActiveWarnings() {
        return warningRecordRepository.findByStatus("ACTIVE");
    }

    public List<WarningRecord> findByEntityIdAndEntityType(Long entityId, String entityType) {
        return warningRecordRepository.findByEntityIdAndEntityType(entityId, entityType);
    }

    public List<WarningRecord> findAll() {
        return warningRecordRepository.findAll();
    }
}
