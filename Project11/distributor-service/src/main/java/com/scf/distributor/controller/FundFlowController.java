package com.scf.distributor.controller;

import com.scf.common.model.Result;
import com.scf.distributor.entity.FundFlow;
import com.scf.distributor.service.FundFlowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/fund-flow")
public class FundFlowController {

    @Autowired
    private FundFlowService fundFlowService;

    @GetMapping("/application/{applicationId}")
    public Result<List<FundFlow>> findByApplicationId(@PathVariable Long applicationId) {
        return Result.ok(fundFlowService.findByApplicationId(applicationId));
    }

    @GetMapping("/trace/{applicationId}")
    public Result<List<FundFlow>> traceFundFlow(@PathVariable Long applicationId) {
        return Result.ok(fundFlowService.traceFundFlow(applicationId));
    }
}
