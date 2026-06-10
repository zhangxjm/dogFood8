package com.community.health.service;

import com.community.health.common.PageResult;
import com.community.health.entity.DoctorSchedule;
import com.community.health.repository.DoctorScheduleRepository;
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
public class ScheduleService {

    @Autowired
    private DoctorScheduleRepository doctorScheduleRepository;

    public PageResult<DoctorSchedule> getScheduleList(Long doctorId, int pageNum, int pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.ASC, "scheduleDate"));
        Page<DoctorSchedule> page;
        if (doctorId != null) {
            page = doctorScheduleRepository.findByDoctorId(doctorId, pageable);
        } else {
            page = doctorScheduleRepository.findAll(pageable);
        }
        return new PageResult<>(page.getContent(), page.getTotalElements(), pageNum, pageSize);
    }

    public List<DoctorSchedule> getSchedulesByDoctorAndDateRange(Long doctorId, LocalDate startDate, LocalDate endDate) {
        return doctorScheduleRepository.findByDoctorIdAndScheduleDateBetween(doctorId, startDate, endDate);
    }

    public List<DoctorSchedule> getAvailableSchedulesByDate(LocalDate date) {
        return doctorScheduleRepository.findByDate(date);
    }

    public DoctorSchedule getScheduleById(Long id) {
        return doctorScheduleRepository.findById(id).orElse(null);
    }

    @Transactional
    public DoctorSchedule createSchedule(DoctorSchedule schedule) {
        return doctorScheduleRepository.save(schedule);
    }

    @Transactional
    public DoctorSchedule updateSchedule(Long id, DoctorSchedule schedule) {
        DoctorSchedule existing = doctorScheduleRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (schedule.getScheduleDate() != null) existing.setScheduleDate(schedule.getScheduleDate());
        if (schedule.getTimeSlot() != null) existing.setTimeSlot(schedule.getTimeSlot());
        if (schedule.getStartTime() != null) existing.setStartTime(schedule.getStartTime());
        if (schedule.getEndTime() != null) existing.setEndTime(schedule.getEndTime());
        if (schedule.getMaxPatients() != null) existing.setMaxPatients(schedule.getMaxPatients());
        if (schedule.getLocation() != null) existing.setLocation(schedule.getLocation());
        if (schedule.getStatus() != null) existing.setStatus(schedule.getStatus());
        return doctorScheduleRepository.save(existing);
    }

    @Transactional
    public boolean deleteSchedule(Long id) {
        if (doctorScheduleRepository.existsById(id)) {
            doctorScheduleRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Transactional
    public boolean incrementBookedPatients(Long scheduleId) {
        DoctorSchedule schedule = doctorScheduleRepository.findById(scheduleId).orElse(null);
        if (schedule == null) {
            return false;
        }
        if (schedule.getBookedPatients() >= schedule.getMaxPatients()) {
            return false;
        }
        schedule.setBookedPatients(schedule.getBookedPatients() + 1);
        doctorScheduleRepository.save(schedule);
        return true;
    }

    @Transactional
    public boolean decrementBookedPatients(Long scheduleId) {
        DoctorSchedule schedule = doctorScheduleRepository.findById(scheduleId).orElse(null);
        if (schedule == null) {
            return false;
        }
        if (schedule.getBookedPatients() > 0) {
            schedule.setBookedPatients(schedule.getBookedPatients() - 1);
            doctorScheduleRepository.save(schedule);
        }
        return true;
    }

    public long getScheduleCount(Long doctorId, LocalDate startDate, LocalDate endDate) {
        return doctorScheduleRepository.countByDoctorIdAndDateRange(doctorId, startDate, endDate);
    }
}
