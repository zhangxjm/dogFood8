package com.community.health.service;

import com.community.health.common.PageResult;
import com.community.health.entity.Appointment;
import com.community.health.repository.AppointmentRepository;
import com.community.health.repository.DoctorScheduleRepository;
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
public class AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DoctorScheduleRepository doctorScheduleRepository;

    @Autowired
    private ScheduleService scheduleService;

    public PageResult<Appointment> getAppointmentList(Long patientId, Long doctorId, String status, int pageNum, int pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.DESC, "createTime"));
        Page<Appointment> page;
        if (patientId != null) {
            page = appointmentRepository.findByPatientIdOrderByCreateTimeDesc(patientId, pageable);
        } else if (doctorId != null) {
            page = appointmentRepository.findByDoctorIdOrderByAppointmentDateDesc(doctorId, pageable);
        } else {
            page = appointmentRepository.findAll(pageable);
        }
        return new PageResult<>(page.getContent(), page.getTotalElements(), pageNum, pageSize);
    }

    public List<Appointment> getPatientAppointments(Long patientId) {
        return appointmentRepository.findByPatientIdAndAppointmentDate(patientId, LocalDate.now());
    }

    public List<Appointment> getDoctorAppointments(Long doctorId, LocalDate date) {
        return appointmentRepository.findByDoctorIdAndAppointmentDate(doctorId, date);
    }

    public Appointment getAppointmentById(Long id) {
        return appointmentRepository.findById(id).orElse(null);
    }

    @Transactional
    public Appointment createAppointment(Appointment appointment) {
        if (appointment.getScheduleId() != null) {
            boolean success = scheduleService.incrementBookedPatients(appointment.getScheduleId());
            if (!success) {
                throw new RuntimeException("预约失败，该时段已满");
            }
        }
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment updateAppointment(Long id, Appointment appointment) {
        Appointment existing = appointmentRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (appointment.getAppointmentDate() != null) existing.setAppointmentDate(appointment.getAppointmentDate());
        if (appointment.getAppointmentTime() != null) existing.setAppointmentTime(appointment.getAppointmentTime());
        if (appointment.getReason() != null) existing.setReason(appointment.getReason());
        if (appointment.getStatus() != null) existing.setStatus(appointment.getStatus());
        return appointmentRepository.save(existing);
    }

    @Transactional
    public boolean cancelAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id).orElse(null);
        if (appointment == null) {
            return false;
        }
        if (appointment.getScheduleId() != null) {
            scheduleService.decrementBookedPatients(appointment.getScheduleId());
        }
        appointment.setStatus("CANCELLED");
        appointmentRepository.save(appointment);
        return true;
    }

    @Transactional
    public boolean deleteAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id).orElse(null);
        if (appointment != null && appointment.getScheduleId() != null) {
            scheduleService.decrementBookedPatients(appointment.getScheduleId());
        }
        if (appointmentRepository.existsById(id)) {
            appointmentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public Map<String, Object> getAppointmentStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", appointmentRepository.count());
        
        List<Object[]> statusStats = appointmentRepository.countByStatus();
        Map<String, Long> statusMap = new HashMap<>();
        for (Object[] row : statusStats) {
            String status = (String) row[0];
            Long count = (Long) row[1];
            statusMap.put(status, count);
        }
        stats.put("statusStats", statusMap);
        
        return stats;
    }

    public long getAppointmentCount(Long doctorId, LocalDate startDate, LocalDate endDate) {
        return appointmentRepository.countByDoctorIdAndDateRange(doctorId, startDate, endDate);
    }
}
