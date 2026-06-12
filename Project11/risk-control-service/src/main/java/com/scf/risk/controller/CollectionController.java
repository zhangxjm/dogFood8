package com.scf.risk.controller;

import com.scf.common.model.Result;
import com.scf.risk.entity.CollectionRecord;
import com.scf.risk.service.CollectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/collection")
public class CollectionController {

    @Autowired
    private CollectionService collectionService;

    @PostMapping("/save")
    public Result<CollectionRecord> createCollection(@RequestBody CollectionRecord record) {
        return Result.ok(collectionService.createCollection(record));
    }

    @PutMapping("/execute/{id}")
    public Result<CollectionRecord> executeCollection(@PathVariable Long id) {
        CollectionRecord record = collectionService.executeCollection(id);
        if (record != null) {
            return Result.ok(record);
        }
        return Result.fail("催收记录不存在");
    }

    @GetMapping("/application/{applicationId}")
    public Result<List<CollectionRecord>> findByApplicationId(@PathVariable Long applicationId) {
        return Result.ok(collectionService.findByApplicationId(applicationId));
    }

    @GetMapping("/status/{status}")
    public Result<List<CollectionRecord>> findByStatus(@PathVariable String status) {
        return Result.ok(collectionService.findByCollectionStatus(status));
    }
}
