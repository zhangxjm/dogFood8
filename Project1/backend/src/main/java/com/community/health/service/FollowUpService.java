package com.community.health.service;

import com.community.health.common.PageResult;
import com.community.health.entity.FollowUpRecord;
import com.community.health.repository.FollowUpRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class FollowUpService {

    @Autowired
    private FollowUpRecordRepository followUpRecordRepository;

    public PageResult<FollowUpRecord> getFollowUpList(Long patientId, Long doctorId, int pageNum, int pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.DESC, "followUpDate"));
        Page<FollowUpRecord> page;
        if (patientId != null) {
            page = followUpRecordRepository.findByPatientId(patientId, pageable);
        } else if (doctorId != null) {
            page = followUpRecordRepository.findByDoctorId(doctorId, pageable);
        } else {
            page = followUpRecordRepository.findAll(pageable);
        }
        return new PageResult<>(page.getContent(), page.getTotalElements(), pageNum, pageSize);
    }

    public List<FollowUpRecord> getPatientFollowUps(Long patientId) {
        return followUpRecordRepository.findByPatientIdOrderByFollowUpDateDesc(patientId);
    }

    public FollowUpRecord getFollowUpById(Long id) {
        return followUpRecordRepository.findById(id).orElse(null);
    }

    @Transactional
    public FollowUpRecord createFollowUp(FollowUpRecord record) {
        return followUpRecordRepository.save(record);
    }

    @Transactional
    public FollowUpRecord updateFollowUp(Long id, FollowUpRecord record) {
        FollowUpRecord existing = followUpRecordRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (record.getFollowUpDate() != null) existing.setFollowUpDate(record.getFollowUpDate());
        if (record.getFollowUpType() != null) existing.setFollowUpType(record.getFollowUpType());
        if (record.getFollowUpWay() != null) existing.setFollowUpWay(record.getFollowUpWay());
        if (record.getContent() != null) existing.setContent(record.getContent());
        if (record.getSymptoms() != null) existing.setSymptoms(record.getSymptoms());
        if (record.getDiagnosis() != null) existing.setDiagnosis(record.getDiagnosis());
        if (record.getTreatment() != null) existing.setTreatment(record.getTreatment());
        if (record.getAdvice() != null) existing.setAdvice(record.getAdvice());
        if (record.getNextFollowUpDate() != null) existing.setNextFollowUpDate(record.getNextFollowUpDate());
        if (record.getStatus() != null) existing.setStatus(record.getStatus());
        if (record.getIsReminderSent() != null) existing.setIsReminderSent(record.getIsReminderSent());
        return followUpRecordRepository.save(existing);
    }

    @Transactional
    public boolean deleteFollowUp(Long id) {
        if (followUpRecordRepository.existsById(id)) {
            followUpRecordRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<FollowUpRecord> getUpcomingFollowUps(int days) {
        LocalDate startDate = LocalDate.now();
        LocalDate endDate = startDate.plusDays(days);
        return followUpRecordRepository.findUpcomingFollowUps(startDate, endDate);
    }

    public Map<String, Object> getFollowUpStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", followUpRecordRepository.count());
        
        LocalDate now = LocalDate.now();
        LocalDate monthStart = now.withDayOfMonth(1);
        stats.put("monthlyCount", followUpRecordRepository.countByFollowUpDateBetween(monthStart, now));
        
        List<Object[]> typeStats = followUpRecordRepository.countByFollowUpType();
        Map<String, Long> typeMap = new HashMap<>();
        for (Object[] row : typeStats) {
            String type = (String) row[0];
            Long count = (Long) row[1];
            typeMap.put(type, count);
        }
        stats.put("typeStats", typeMap);
        
        return stats;
    }
}
