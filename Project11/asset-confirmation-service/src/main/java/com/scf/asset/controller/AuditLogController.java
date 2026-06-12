package com.scf.asset.controller;

import com.scf.asset.entity.AuditLog;
import com.scf.asset.service.AuditLogService;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/audit-log")
public class AuditLogController {

    @Autowired
    private AuditLogService auditLogService;

    @GetMapping("/module/{module}")
    public Result<List<AuditLog>> findByModule(@PathVariable String module) {
        return Result.ok(auditLogService.findByModule(module));
    }

    @GetMapping("/list")
    public Result<List<AuditLog>> findAll() {
        return Result.ok(auditLogService.findAll());
    }
}
