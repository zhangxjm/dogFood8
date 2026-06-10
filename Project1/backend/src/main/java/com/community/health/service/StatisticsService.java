package com.community.health.service;

import com.community.health.entity.Doctor;
import com.community.health.entity.Patient;
import com.community.health.repository.AppointmentRepository;
import com.community.health.repository.DoctorScheduleRepository;
import com.community.health.repository.FollowUpRecordRepository;
import com.community.health.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatisticsService {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorService doctorService;

    @Autowired
    private FollowUpRecordRepository followUpRecordRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DoctorScheduleRepository doctorScheduleRepository;

    public Map<String, Object> getDashboardStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        stats.put("totalPatients", patientRepository.count());
        stats.put("activePatients", patientRepository.countByStatus("ACTIVE"));
        stats.put("totalDoctors", doctorService.getDoctorStatistics().get("total"));
        stats.put("activeDoctors", doctorService.getDoctorStatistics().get("activeCount"));
        stats.put("totalFollowUps", followUpRecordRepository.count());
        
        LocalDate now = LocalDate.now();
        LocalDate monthStart = now.withDayOfMonth(1);
        stats.put("monthlyFollowUps", followUpRecordRepository.countByFollowUpDateBetween(monthStart, now));
        stats.put("monthlyAppointments", appointmentRepository.count());
        
        return stats;
    }

    public Map<String, Object> getDoctorWorkload(Long doctorId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> workload = new HashMap<>();
        
        workload.put("doctorId", doctorId);
        workload.put("startDate", startDate);
        workload.put("endDate", endDate);
        
        long scheduleCount = doctorScheduleRepository.countByDoctorIdAndDateRange(doctorId, startDate, endDate);
        long appointmentCount = appointmentRepository.countByDoctorIdAndDateRange(doctorId, startDate, endDate);
        long followUpCount = followUpRecordRepository.count();
        
        workload.put("scheduleCount", scheduleCount);
        workload.put("appointmentCount", appointmentCount);
        workload.put("followUpCount", followUpCount);
        
        List<Patient> patients = patientRepository.findByPrimaryDoctorId(doctorId);
        workload.put("patientCount", patients.size());
        
        return workload;
    }

    public List<Map<String, Object>> getAllDoctorsWorkload(LocalDate startDate, LocalDate endDate) {
        List<Map<String, Object>> result = new ArrayList<>();
        List<Doctor> doctors = doctorService.getActiveDoctors();
        
        for (Doctor doctor : doctors) {
            Map<String, Object> workload = getDoctorWorkload(doctor.getId(), startDate, endDate);
            workload.put("doctorName", doctor.getName());
            workload.put("department", doctor.getDepartment());
            workload.put("title", doctor.getTitle());
            result.add(workload);
        }
        
        return result;
    }
}
