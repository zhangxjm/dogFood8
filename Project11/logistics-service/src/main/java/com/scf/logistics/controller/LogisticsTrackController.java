package com.scf.logistics.controller;

import com.scf.common.model.Result;
import com.scf.logistics.entity.LogisticsTrack;
import com.scf.logistics.service.LogisticsTrackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/track")
public class LogisticsTrackController {

    @Autowired
    private LogisticsTrackService logisticsTrackService;

    @PostMapping("/add")
    public Result<LogisticsTrack> addTrack(@RequestBody LogisticsTrack logisticsTrack) {
        return Result.ok(logisticsTrackService.addTrack(logisticsTrack));
    }

    @GetMapping("/shipment/{shipmentId}")
    public Result<List<LogisticsTrack>> findByShipmentId(@PathVariable Long shipmentId) {
        return Result.ok(logisticsTrackService.findByShipmentId(shipmentId));
    }
}
