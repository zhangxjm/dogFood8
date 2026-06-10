package com.power.dispatch.controller;

import com.power.dispatch.common.PageResult;
import com.power.dispatch.common.Result;
import com.power.dispatch.document.ControlCommandDoc;
import com.power.dispatch.document.LoadDataDoc;
import com.power.dispatch.document.OperationLogDoc;
import com.power.dispatch.repository.ControlCommandRepository;
import com.power.dispatch.repository.LoadDataRepository;
import com.power.dispatch.repository.OperationLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/search")
public class SearchController {

    @Lazy
    @Autowired(required = false)
    private LoadDataRepository loadDataRepository;

    @Lazy
    @Autowired(required = false)
    private ControlCommandRepository controlCommandRepository;

    @Lazy
    @Autowired(required = false)
    private OperationLogRepository operationLogRepository;

    @GetMapping("/load")
    public Result<PageResult<LoadDataDoc>> searchLoad(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        try {
            if (loadDataRepository == null) return Result.success(PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
            org.springframework.data.domain.Pageable pageable = PageRequest.of(page - 1, size);
            Page<LoadDataDoc> result = loadDataRepository.findByRegionNameContaining(keyword, pageable);
            return Result.success(PageResult.of(
                    result.getTotalElements(), (long) result.getTotalPages(),
                    (long) page, (long) size, result.getContent()));
        } catch (Exception e) {
            return Result.success(PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
        }
    }

    @GetMapping("/command")
    public Result<PageResult<ControlCommandDoc>> searchCommand(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        try {
            if (controlCommandRepository == null) return Result.success(PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
            org.springframework.data.domain.Pageable pageable = PageRequest.of(page - 1, size);
            Page<ControlCommandDoc> result = controlCommandRepository
                    .findByCommandContentContainingOrTargetNameContaining(keyword, keyword, pageable);
            return Result.success(PageResult.of(
                    result.getTotalElements(), (long) result.getTotalPages(),
                    (long) page, (long) size, result.getContent()));
        } catch (Exception e) {
            return Result.success(PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
        }
    }

    @GetMapping("/log")
    public Result<PageResult<OperationLogDoc>> searchLog(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        try {
            if (operationLogRepository == null) return Result.success(PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
            org.springframework.data.domain.Pageable pageable = PageRequest.of(page - 1, size);
            Page<OperationLogDoc> result = operationLogRepository.findByOperationContaining(keyword, pageable);
            return Result.success(PageResult.of(
                    result.getTotalElements(), (long) result.getTotalPages(),
                    (long) page, (long) size, result.getContent()));
        } catch (Exception e) {
            return Result.success(PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
        }
    }

    @GetMapping("/all")
    public Result<Map<String, Object>> searchAll(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "5") Integer size) {
        Map<String, Object> result = new HashMap<>();
        try {
            org.springframework.data.domain.Pageable pageable = PageRequest.of(page - 1, size);

            if (loadDataRepository != null) {
                Page<LoadDataDoc> loadResult = loadDataRepository.findByRegionNameContaining(keyword, pageable);
                result.put("load", PageResult.of(loadResult.getTotalElements(),
                        (long) loadResult.getTotalPages(), (long) page, (long) size, loadResult.getContent()));
            } else {
                result.put("load", PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
            }

            if (controlCommandRepository != null) {
                Page<ControlCommandDoc> cmdResult = controlCommandRepository
                        .findByCommandContentContainingOrTargetNameContaining(keyword, keyword, pageable);
                result.put("command", PageResult.of(cmdResult.getTotalElements(),
                        (long) cmdResult.getTotalPages(), (long) page, (long) size, cmdResult.getContent()));
            } else {
                result.put("command", PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
            }

            if (operationLogRepository != null) {
                Page<OperationLogDoc> logResult = operationLogRepository.findByOperationContaining(keyword, pageable);
                result.put("log", PageResult.of(logResult.getTotalElements(),
                        (long) logResult.getTotalPages(), (long) page, (long) size, logResult.getContent()));
            } else {
                result.put("log", PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
            }
        } catch (Exception e) {
            result.put("load", PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
            result.put("command", PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
            result.put("log", PageResult.of(0L, 0L, (long) page, (long) size, List.of()));
        }
        return Result.success(result);
    }
}
