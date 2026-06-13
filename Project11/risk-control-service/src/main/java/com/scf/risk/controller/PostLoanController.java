package com.scf.risk.controller;

import com.scf.common.model.Result;
import com.scf.risk.entity.CollectionRecord;
import com.scf.risk.service.CollectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/post-loan/collection")
public class PostLoanController {

    @Autowired
    private CollectionService collectionService;

    @GetMapping("/list")
    public Result<List<CollectionRecord>> list() {
        return Result.ok(collectionService.findAll());
    }

    @PostMapping("/{id}/execute")
    public Result<CollectionRecord> execute(@PathVariable Long id) {
        CollectionRecord record = collectionService.executeCollection(id);
        if (record != null) {
            return Result.ok(record);
        }
        return Result.fail("催收记录不存在");
    }

    @GetMapping("/{id}")
    public Result<CollectionRecord> findById(@PathVariable Long id) {
        return collectionService.findById(id)
                .map(Result::ok)
                .orElse(Result.fail("催收记录不存在"));
    }
}
