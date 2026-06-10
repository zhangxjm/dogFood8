package com.community.health.controller;

import com.community.health.common.PageResult;
import com.community.health.common.Result;
import com.community.health.entity.Doctor;
import com.community.health.service.DoctorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/doctors")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;

    @GetMapping
    public Result<PageResult<Doctor>> getDoctorList(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String department,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        return Result.success(doctorService.getDoctorList(name, department, pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<Doctor> getDoctorById(@PathVariable Long id) {
        Doctor doctor = doctorService.getDoctorById(id);
        if (doctor == null) {
            return Result.error("医生不存在");
        }
        return Result.success(doctor);
    }

    @GetMapping("/employeeNo/{employeeNo}")
    public Result<Doctor> getDoctorByEmployeeNo(@PathVariable String employeeNo) {
        Doctor doctor = doctorService.getDoctorByEmployeeNo(employeeNo);
        if (doctor == null) {
            return Result.error("医生不存在");
        }
        return Result.success(doctor);
    }

    @PostMapping
    public Result<Doctor> createDoctor(@RequestBody Doctor doctor) {
        Doctor existing = doctorService.getDoctorByEmployeeNo(doctor.getEmployeeNo());
        if (existing != null) {
            return Result.error("工号已存在");
        }
        return Result.success("创建成功", doctorService.createDoctor(doctor));
    }

    @PutMapping("/{id}")
    public Result<Doctor> updateDoctor(@PathVariable Long id, @RequestBody Doctor doctor) {
        Doctor updated = doctorService.updateDoctor(id, doctor);
        if (updated == null) {
            return Result.error("医生不存在");
        }
        return Result.success("更新成功", updated);
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteDoctor(@PathVariable Long id) {
        if (doctorService.deleteDoctor(id)) {
            return Result.success();
        }
        return Result.error("删除失败");
    }

    @GetMapping("/department/{department}")
    public Result<List<Doctor>> getDoctorsByDepartment(@PathVariable String department) {
        return Result.success(doctorService.getDoctorsByDepartment(department));
    }

    @GetMapping("/active")
    public Result<List<Doctor>> getActiveDoctors() {
        return Result.success(doctorService.getActiveDoctors());
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getDoctorStatistics() {
        return Result.success(doctorService.getDoctorStatistics());
    }
}
