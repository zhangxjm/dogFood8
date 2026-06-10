package com.community.health.service;

import com.community.health.common.PageResult;
import com.community.health.entity.MedicationRecord;
import com.community.health.repository.MedicationRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class MedicationService {

    @Autowired
    private MedicationRecordRepository medicationRecordRepository;

    public PageResult<MedicationRecord> getMedicationList(Long patientId, int pageNum, int pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.DESC, "createTime"));
        Page<MedicationRecord> page;
        if (patientId != null) {
            page = medicationRecordRepository.findByPatientId(patientId, pageable);
        } else {
            page = medicationRecordRepository.findAll(pageable);
        }
        return new PageResult<>(page.getContent(), page.getTotalElements(), pageNum, pageSize);
    }

    public List<MedicationRecord> getPatientMedications(Long patientId) {
        return medicationRecordRepository.findByPatientIdOrderByCreateTimeDesc(patientId);
    }

    public List<MedicationRecord> getActiveMedications(Long patientId) {
        return medicationRecordRepository.findActiveMedications(patientId, LocalDate.now());
    }

    public MedicationRecord getMedicationById(Long id) {
        return medicationRecordRepository.findById(id).orElse(null);
    }

    @Transactional
    public MedicationRecord createMedication(MedicationRecord record) {
        return medicationRecordRepository.save(record);
    }

    @Transactional
    public MedicationRecord updateMedication(Long id, MedicationRecord record) {
        MedicationRecord existing = medicationRecordRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (record.getMedicationName() != null) existing.setMedicationName(record.getMedicationName());
        if (record.getSpecification() != null) existing.setSpecification(record.getSpecification());
        if (record.getDosage() != null) existing.setDosage(record.getDosage());
        if (record.getFrequency() != null) existing.setFrequency(record.getFrequency());
        if (record.getStartDate() != null) existing.setStartDate(record.getStartDate());
        if (record.getEndDate() != null) existing.setEndDate(record.getEndDate());
        if (record.getNotes() != null) existing.setNotes(record.getNotes());
        if (record.getStatus() != null) existing.setStatus(record.getStatus());
        return medicationRecordRepository.save(existing);
    }

    @Transactional
    public boolean deleteMedication(Long id) {
        if (medicationRecordRepository.existsById(id)) {
            medicationRecordRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
