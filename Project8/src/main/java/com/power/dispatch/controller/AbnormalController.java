package com.power.dispatch.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.power.dispatch.common.PageResult;
import com.power.dispatch.common.Result;
import com.power.dispatch.entity.AbnormalElectricity;
import com.power.dispatch.service.AbnormalDetectionService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/abnormal")
public class AbnormalController {

    @Autowired
    private AbnormalDetectionService abnormalDetectionService;

    @GetMapping("/page")
    public Result<PageResult<AbnormalElectricity>> page(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) Integer handleStatus,
            @RequestParam(required = false) Integer severityLevel) {
        IPage<AbnormalElectricity> result = abnormalDetectionService.page(page, size, handleStatus, severityLevel);
        return Result.success(PageResult.of(
                result.getTotal(), result.getPages(), result.getCurrent(), result.getSize(), result.getRecords()));
    }

    @PostMapping("/detect-load")
    public Result<List<AbnormalElectricity>> detectAbnormalLoad() {
        try {
            return Result.success(abnormalDetectionService.detectAbnormalLoad());
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/detect-industrial")
    public Result<List<AbnormalElectricity>> detectAbnormalIndustrial() {
        try {
            return Result.success(abnormalDetectionService.detectAbnormalIndustrial());
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/handle/{id}")
    public Result<AbnormalElectricity> handleAbnormal(
            @PathVariable Long id,
            @RequestBody Map<String, String> params,
            HttpServletRequest request) {
        try {
            Long handlerId = (Long) request.getAttribute("userId");
            String handlerName = (String) request.getAttribute("username");
            String measures = params.getOrDefault("measures", "");
            return Result.success(abnormalDetectionService.handleAbnormal(id, measures, handlerId, handlerName));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
