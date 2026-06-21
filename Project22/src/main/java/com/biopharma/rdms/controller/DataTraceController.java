package com.biopharma.rdms.controller;

import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.DataTrace;
import com.biopharma.rdms.service.DataTraceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trace")
public class DataTraceController {

    @Autowired
    private DataTraceService dataTraceService;

    @GetMapping("/list")
    public Result<List<DataTrace>> list() {
        try {
            return Result.success(dataTraceService.list());
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/listByRecord/{tableName}/{recordId}")
    public Result<List<DataTrace>> listByRecord(@PathVariable String tableName, @PathVariable Long recordId) {
        try {
            return Result.success(dataTraceService.listByTableAndRecordId(tableName, recordId));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
