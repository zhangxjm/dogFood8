package com.community.health.controller;

import com.community.health.common.PageResult;
import com.community.health.common.Result;
import com.community.health.entity.FollowUpRecord;
import com.community.health.service.FollowUpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/follow-ups")
public class FollowUpController {

    @Autowired
    private FollowUpService followUpService;

    @GetMapping
    public Result<PageResult<FollowUpRecord>> getFollowUpList(
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        return Result.success(followUpService.getFollowUpList(patientId, doctorId, pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<FollowUpRecord> getFollowUpById(@PathVariable Long id) {
        FollowUpRecord record = followUpService.getFollowUpById(id);
        if (record == null) {
            return Result.error("随访记录不存在");
        }
        return Result.success(record);
    }

    @GetMapping("/patient/{patientId}")
    public Result<List<FollowUpRecord>> getPatientFollowUps(@PathVariable Long patientId) {
        return Result.success(followUpService.getPatientFollowUps(patientId));
    }

    @PostMapping
    public Result<FollowUpRecord> createFollowUp(@RequestBody FollowUpRecord record) {
        return Result.success("创建成功", followUpService.createFollowUp(record));
    }

    @PutMapping("/{id}")
    public Result<FollowUpRecord> updateFollowUp(@PathVariable Long id, @RequestBody FollowUpRecord record) {
        FollowUpRecord updated = followUpService.updateFollowUp(id, record);
        if (updated == null) {
            return Result.error("随访记录不存在");
        }
        return Result.success("更新成功", updated);
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteFollowUp(@PathVariable Long id) {
        if (followUpService.deleteFollowUp(id)) {
            return Result.success();
        }
        return Result.error("删除失败");
    }

    @GetMapping("/upcoming")
    public Result<List<FollowUpRecord>> getUpcomingFollowUps(@RequestParam(defaultValue = "7") int days) {
        return Result.success(followUpService.getUpcomingFollowUps(days));
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getFollowUpStatistics() {
        return Result.success(followUpService.getFollowUpStatistics());
    }
}
