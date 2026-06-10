package com.community.health.controller;

import com.community.health.common.PageResult;
import com.community.health.common.Result;
import com.community.health.entity.Appointment;
import com.community.health.service.AppointmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @GetMapping
    public Result<PageResult<Appointment>> getAppointmentList(
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        return Result.success(appointmentService.getAppointmentList(patientId, doctorId, status, pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<Appointment> getAppointmentById(@PathVariable Long id) {
        Appointment appointment = appointmentService.getAppointmentById(id);
        if (appointment == null) {
            return Result.error("预约不存在");
        }
        return Result.success(appointment);
    }

    @GetMapping("/patient/{patientId}/today")
    public Result<List<Appointment>> getPatientAppointments(@PathVariable Long patientId) {
        return Result.success(appointmentService.getPatientAppointments(patientId));
    }

    @GetMapping("/doctor/{doctorId}/date/{date}")
    public Result<List<Appointment>> getDoctorAppointments(
            @PathVariable Long doctorId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return Result.success(appointmentService.getDoctorAppointments(doctorId, date));
    }

    @PostMapping
    public Result<Appointment> createAppointment(@RequestBody Appointment appointment) {
        try {
            return Result.success("预约成功", appointmentService.createAppointment(appointment));
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<Appointment> updateAppointment(@PathVariable Long id, @RequestBody Appointment appointment) {
        Appointment updated = appointmentService.updateAppointment(id, appointment);
        if (updated == null) {
            return Result.error("预约不存在");
        }
        return Result.success("更新成功", updated);
    }

    @PutMapping("/{id}/cancel")
    public Result<Void> cancelAppointment(@PathVariable Long id) {
        if (appointmentService.cancelAppointment(id)) {
            return Result.success();
        }
        return Result.error("取消失败");
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteAppointment(@PathVariable Long id) {
        if (appointmentService.deleteAppointment(id)) {
            return Result.success();
        }
        return Result.error("删除失败");
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getAppointmentStatistics() {
        return Result.success(appointmentService.getAppointmentStatistics());
    }
}
