package com.community.health.service;

import com.community.health.common.PageResult;
import com.community.health.entity.Patient;
import com.community.health.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PatientService {

    @Autowired
    private PatientRepository patientRepository;

    public PageResult<Patient> getPatientList(String name, String diseaseType, String status, int pageNum, int pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.DESC, "createTime"));
        Page<Patient> page = patientRepository.findByConditions(name, diseaseType, status, pageable);
        return new PageResult<>(page.getContent(), page.getTotalElements(), pageNum, pageSize);
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id).orElse(null);
    }

    public Patient getPatientByIdCard(String idCard) {
        return patientRepository.findByIdCard(idCard);
    }

    @Transactional
    public Patient createPatient(Patient patient) {
        if (patient.getBirthday() != null && patient.getAge() == null) {
            patient.setAge(Period.between(patient.getBirthday(), LocalDate.now()).getYears());
        }
        return patientRepository.save(patient);
    }

    @Transactional
    public Patient updatePatient(Long id, Patient patient) {
        Patient existing = patientRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (patient.getName() != null) existing.setName(patient.getName());
        if (patient.getPhone() != null) existing.setPhone(patient.getPhone());
        if (patient.getGender() != null) existing.setGender(patient.getGender());
        if (patient.getAge() != null) existing.setAge(patient.getAge());
        if (patient.getBirthday() != null) {
            existing.setBirthday(patient.getBirthday());
            existing.setAge(Period.between(patient.getBirthday(), LocalDate.now()).getYears());
        }
        if (patient.getAddress() != null) existing.setAddress(patient.getAddress());
        if (patient.getDiseaseType() != null) existing.setDiseaseType(patient.getDiseaseType());
        if (patient.getMedicalHistory() != null) existing.setMedicalHistory(patient.getMedicalHistory());
        if (patient.getAllergyHistory() != null) existing.setAllergyHistory(patient.getAllergyHistory());
        if (patient.getPrimaryDoctorId() != null) existing.setPrimaryDoctorId(patient.getPrimaryDoctorId());
        if (patient.getStatus() != null) existing.setStatus(patient.getStatus());
        return patientRepository.save(existing);
    }

    @Transactional
    public boolean deletePatient(Long id) {
        if (patientRepository.existsById(id)) {
            patientRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<Patient> getPatientsByDoctor(Long doctorId) {
        return patientRepository.findByPrimaryDoctorId(doctorId);
    }

    public Map<String, Object> getPatientStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", patientRepository.count());
        stats.put("activeCount", patientRepository.countByStatus("ACTIVE"));
        
        List<Object[]> diseaseTypeStats = patientRepository.countByDiseaseType();
        Map<String, Long> diseaseTypeMap = new HashMap<>();
        for (Object[] row : diseaseTypeStats) {
            String type = (String) row[0];
            Long count = (Long) row[1];
            diseaseTypeMap.put(type, count);
        }
        stats.put("diseaseTypeStats", diseaseTypeMap);
        
        return stats;
    }
}
