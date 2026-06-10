package com.community.health.service;

import com.community.health.common.PageResult;
import com.community.health.entity.Doctor;
import com.community.health.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DoctorService {

    @Autowired
    private DoctorRepository doctorRepository;

    public PageResult<Doctor> getDoctorList(String name, String department, int pageNum, int pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.DESC, "createTime"));
        Page<Doctor> page;
        if (name != null && !name.isEmpty()) {
            page = doctorRepository.findByNameContaining(name, pageable);
        } else {
            page = doctorRepository.findAll(pageable);
        }
        return new PageResult<>(page.getContent(), page.getTotalElements(), pageNum, pageSize);
    }

    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id).orElse(null);
    }

    public Doctor getDoctorByEmployeeNo(String employeeNo) {
        return doctorRepository.findByEmployeeNo(employeeNo);
    }

    @Transactional
    public Doctor createDoctor(Doctor doctor) {
        return doctorRepository.save(doctor);
    }

    @Transactional
    public Doctor updateDoctor(Long id, Doctor doctor) {
        Doctor existing = doctorRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (doctor.getName() != null) existing.setName(doctor.getName());
        if (doctor.getPhone() != null) existing.setPhone(doctor.getPhone());
        if (doctor.getGender() != null) existing.setGender(doctor.getGender());
        if (doctor.getAge() != null) existing.setAge(doctor.getAge());
        if (doctor.getDepartment() != null) existing.setDepartment(doctor.getDepartment());
        if (doctor.getTitle() != null) existing.setTitle(doctor.getTitle());
        if (doctor.getSpecialty() != null) existing.setSpecialty(doctor.getSpecialty());
        if (doctor.getStatus() != null) existing.setStatus(doctor.getStatus());
        return doctorRepository.save(existing);
    }

    @Transactional
    public boolean deleteDoctor(Long id) {
        if (doctorRepository.existsById(id)) {
            doctorRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<Doctor> getDoctorsByDepartment(String department) {
        return doctorRepository.findByDepartment(department);
    }

    public List<Doctor> getActiveDoctors() {
        return doctorRepository.findByStatus("ACTIVE");
    }

    public Map<String, Object> getDoctorStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", doctorRepository.count());
        stats.put("activeCount", doctorRepository.countByStatus("ACTIVE"));
        return stats;
    }
}
