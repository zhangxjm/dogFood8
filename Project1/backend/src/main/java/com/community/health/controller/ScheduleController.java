package com.community.health.controller;

import com.community.health.common.PageResult;
import com.community.health.common.Result;
import com.community.health.entity.DoctorSchedule;
import com.community.health.service.ScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/schedules")
public class ScheduleController {

    @Autowired
    private ScheduleService scheduleService;

    @GetMapping
    public Result<PageResult<DoctorSchedule>> getScheduleList(
            @RequestParam(required = false) Long doctorId,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        return Result.success(scheduleService.getScheduleList(doctorId, pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<DoctorSchedule> getScheduleById(@PathVariable Long id) {
        DoctorSchedule schedule = scheduleService.getScheduleById(id);
        if (schedule == null) {
            return Result.error("排班不存在");
        }
        return Result.success(schedule);
    }

    @GetMapping("/doctor/{doctorId}")
    public Result<List<DoctorSchedule>> getSchedulesByDoctorAndDateRange(
            @PathVariable Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return Result.success(scheduleService.getSchedulesByDoctorAndDateRange(doctorId, startDate, endDate));
    }

    @GetMapping("/date/{date}")
    public Result<List<DoctorSchedule>> getAvailableSchedulesByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return Result.success(scheduleService.getAvailableSchedulesByDate(date));
    }

    @PostMapping
    public Result<DoctorSchedule> createSchedule(@RequestBody DoctorSchedule schedule) {
        return Result.success("创建成功", scheduleService.createSchedule(schedule));
    }

    @PutMapping("/{id}")
    public Result<DoctorSchedule> updateSchedule(@PathVariable Long id, @RequestBody DoctorSchedule schedule) {
        DoctorSchedule updated = scheduleService.updateSchedule(id, schedule);
        if (updated == null) {
            return Result.error("排班不存在");
        }
        return Result.success("更新成功", updated);
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteSchedule(@PathVariable Long id) {
        if (scheduleService.deleteSchedule(id)) {
            return Result.success();
        }
        return Result.error("删除失败");
    }
}
