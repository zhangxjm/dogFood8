package com.scf.core.controller;

import com.scf.common.model.Result;
import com.scf.core.entity.Receivable;
import com.scf.core.service.ReceivableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/receivable")
public class ReceivableController {

    @Autowired
    private ReceivableService receivableService;

    @PostMapping("/save")
    public Result<Receivable> save(@RequestBody Receivable receivable) {
        return Result.ok(receivableService.save(receivable));
    }

    @GetMapping("/{id}")
    public Result<Receivable> findById(@PathVariable Long id) {
        return Result.ok(receivableService.findById(id).orElse(null));
    }

    @GetMapping("/enterprise/{enterpriseId}")
    public Result<List<Receivable>> findByEnterpriseId(@PathVariable Long enterpriseId) {
        return Result.ok(receivableService.findByEnterpriseId(enterpriseId));
    }

    @GetMapping("/list")
    public Result<List<Receivable>> findAll() {
        return Result.ok(receivableService.findAll());
    }

    @PutMapping("/confirm/{id}")
    public Result<Receivable> confirmReceivable(@PathVariable Long id) {
        Receivable receivable = receivableService.confirmReceivable(id);
        if (receivable == null) {
            return Result.fail("应收账款不存在");
        }
        return Result.ok(receivable);
    }
}
