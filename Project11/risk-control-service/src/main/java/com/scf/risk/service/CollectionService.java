package com.scf.risk.service;

import com.scf.risk.entity.CollectionRecord;
import com.scf.risk.repository.CollectionRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CollectionService {

    @Autowired
    private CollectionRecordRepository collectionRecordRepository;

    public CollectionRecord createCollection(CollectionRecord record) {
        record.setCreateTime(LocalDateTime.now());
        record.setUpdateTime(LocalDateTime.now());
        return collectionRecordRepository.save(record);
    }

    public List<CollectionRecord> findByApplicationId(Long applicationId) {
        return collectionRecordRepository.findByApplicationId(applicationId);
    }

    public List<CollectionRecord> findByCollectionStatus(String status) {
        return collectionRecordRepository.findByCollectionStatus(status);
    }

    public List<CollectionRecord> findAll() {
        return collectionRecordRepository.findAll();
    }

    public java.util.Optional<CollectionRecord> findById(Long id) {
        return collectionRecordRepository.findById(id);
    }

    public CollectionRecord executeCollection(Long id) {
        CollectionRecord record = collectionRecordRepository.findById(id).orElse(null);
        if (record != null) {
            record.setCollectionStatus("COMPLETED");
            record.setCollectionTime(LocalDateTime.now());
            record.setCollectionResult("催收完成-已达成还款协议");
            record.setUpdateTime(LocalDateTime.now());
            return collectionRecordRepository.save(record);
        }
        return null;
    }
}
