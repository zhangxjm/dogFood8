package com.scf.logistics.controller;

import com.scf.common.model.Result;
import com.scf.logistics.entity.Shipment;
import com.scf.logistics.service.ShipmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/shipment")
public class ShipmentController {

    @Autowired
    private ShipmentService shipmentService;

    @PostMapping("/save")
    public Result<Shipment> save(@RequestBody Shipment shipment) {
        return Result.ok(shipmentService.save(shipment));
    }

    @GetMapping("/{id}")
    public Result<Shipment> findById(@PathVariable Long id) {
        return shipmentService.findById(id)
                .map(Result::ok)
                .orElse(Result.fail("物流单不存在"));
    }

    @GetMapping("/logistics/{logisticsId}")
    public Result<List<Shipment>> findByLogisticsId(@PathVariable Long logisticsId) {
        return Result.ok(shipmentService.findByLogisticsId(logisticsId));
    }

    @GetMapping("/order/{orderId}")
    public Result<List<Shipment>> findByOrderId(@PathVariable Long orderId) {
        return Result.ok(shipmentService.findByOrderId(orderId));
    }

    @GetMapping("/list")
    public Result<List<Shipment>> list() {
        return Result.ok(shipmentService.findAll());
    }

    @GetMapping("/{id}/track")
    public Result<List<com.scf.logistics.entity.LogisticsTrack>> getTrack(@PathVariable Long id) {
        List<com.scf.logistics.entity.LogisticsTrack> tracks = trackService.findByShipmentId(id);
        return Result.ok(tracks);
    }

    @Autowired
    private com.scf.logistics.service.LogisticsTrackService trackService;

    @PutMapping("/status")
    public Result<Shipment> updateStatus(@RequestParam Long id, @RequestParam String status) {
        Shipment shipment = shipmentService.updateStatus(id, status);
        if (shipment != null) {
            return Result.ok(shipment);
        }
        return Result.fail("物流单不存在");
    }

    @PutMapping("/deliver/{id}")
    public Result<Shipment> deliver(@PathVariable Long id) {
        Shipment shipment = shipmentService.deliver(id);
        if (shipment != null) {
            return Result.ok(shipment);
        }
        return Result.fail("物流单不存在");
    }
}
