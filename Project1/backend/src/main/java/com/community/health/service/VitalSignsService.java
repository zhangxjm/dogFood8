package com.community.health.service;

import com.community.health.common.PageResult;
import com.community.health.entity.VitalSigns;
import com.community.health.repository.VitalSignsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class VitalSignsService {

    @Autowired
    private VitalSignsRepository vitalSignsRepository;

    public PageResult<VitalSigns> getVitalSignsList(Long patientId, int pageNum, int pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.DESC, "recordDate"));
        Page<VitalSigns> page;
        if (patientId != null) {
            page = vitalSignsRepository.findByPatientIdOrderByRecordDateDesc(patientId, pageable);
        } else {
            page = vitalSignsRepository.findAll(pageable);
        }
        return new PageResult<>(page.getContent(), page.getTotalElements(), pageNum, pageSize);
    }

    public List<VitalSigns> getPatientVitalSigns(Long patientId) {
        return vitalSignsRepository.findByPatientIdOrderByRecordDateDesc(patientId);
    }

    public List<VitalSigns> getVitalSignsByDateRange(Long patientId, LocalDate startDate, LocalDate endDate) {
        return vitalSignsRepository.findByPatientIdAndDateRange(patientId, startDate, endDate);
    }

    public VitalSigns getLatestVitalSigns(Long patientId) {
        return vitalSignsRepository.findTopByPatientIdOrderByRecordDateDesc(patientId);
    }

    public VitalSigns getVitalSignsById(Long id) {
        return vitalSignsRepository.findById(id).orElse(null);
    }

    @Transactional
    public VitalSigns createVitalSigns(VitalSigns vitalSigns) {
        if (vitalSigns.getWeight() != null && vitalSigns.getHeight() != null && vitalSigns.getHeight() > 0) {
            double heightM = vitalSigns.getHeight() / 100.0;
            double bmi = vitalSigns.getWeight() / (heightM * heightM);
            vitalSigns.setBmi(Math.round(bmi * 100.0) / 100.0);
        }
        return vitalSignsRepository.save(vitalSigns);
    }

    @Transactional
    public VitalSigns updateVitalSigns(Long id, VitalSigns vitalSigns) {
        VitalSigns existing = vitalSignsRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (vitalSigns.getRecordDate() != null) existing.setRecordDate(vitalSigns.getRecordDate());
        if (vitalSigns.getSystolicPressure() != null) existing.setSystolicPressure(vitalSigns.getSystolicPressure());
        if (vitalSigns.getDiastolicPressure() != null) existing.setDiastolicPressure(vitalSigns.getDiastolicPressure());
        if (vitalSigns.getBloodSugarFasting() != null) existing.setBloodSugarFasting(vitalSigns.getBloodSugarFasting());
        if (vitalSigns.getBloodSugarPostprandial() != null) existing.setBloodSugarPostprandial(vitalSigns.getBloodSugarPostprandial());
        if (vitalSigns.getHeartRate() != null) existing.setHeartRate(vitalSigns.getHeartRate());
        if (vitalSigns.getWeight() != null) existing.setWeight(vitalSigns.getWeight());
        if (vitalSigns.getHeight() != null) existing.setHeight(vitalSigns.getHeight());
        if (vitalSigns.getRecordSource() != null) existing.setRecordSource(vitalSigns.getRecordSource());
        if (vitalSigns.getRemarks() != null) existing.setRemarks(vitalSigns.getRemarks());
        
        if (vitalSigns.getWeight() != null && vitalSigns.getHeight() != null && vitalSigns.getHeight() > 0) {
            double heightM = vitalSigns.getHeight() / 100.0;
            double bmi = vitalSigns.getWeight() / (heightM * heightM);
            existing.setBmi(Math.round(bmi * 100.0) / 100.0);
        }
        
        return vitalSignsRepository.save(existing);
    }

    @Transactional
    public boolean deleteVitalSigns(Long id) {
        if (vitalSignsRepository.existsById(id)) {
            vitalSignsRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public Map<String, Object> getVitalSignsTrend(Long patientId, int days) {
        Map<String, Object> result = new HashMap<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days);
        
        List<VitalSigns> records = vitalSignsRepository.findByPatientIdAndDateRange(patientId, startDate, endDate);
        
        List<String> dates = new ArrayList<>();
        List<Integer> systolicPressures = new ArrayList<>();
        List<Integer> diastolicPressures = new ArrayList<>();
        List<Double> fastingSugars = new ArrayList<>();
        List<Double> postprandialSugars = new ArrayList<>();
        List<Double> weights = new ArrayList<>();
        
        for (VitalSigns vs : records) {
            dates.add(vs.getRecordDate().toString());
            systolicPressures.add(vs.getSystolicPressure());
            diastolicPressures.add(vs.getDiastolicPressure());
            fastingSugars.add(vs.getBloodSugarFasting());
            postprandialSugars.add(vs.getBloodSugarPostprandial());
            weights.add(vs.getWeight());
        }
        
        result.put("dates", dates);
        result.put("systolicPressures", systolicPressures);
        result.put("diastolicPressures", diastolicPressures);
        result.put("fastingSugars", fastingSugars);
        result.put("postprandialSugars", postprandialSugars);
        result.put("weights", weights);
        
        return result;
    }
}
