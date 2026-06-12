package com.scf.logistics.controller;

import com.scf.common.model.Result;
import com.scf.logistics.entity.CargoConfirmation;
import com.scf.logistics.service.CargoConfirmationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/cargo")
public class CargoConfirmationController {

    @Autowired
    private CargoConfirmationService cargoConfirmationService;

    @PostMapping("/save")
    public Result<CargoConfirmation> save(@RequestBody CargoConfirmation cargoConfirmation) {
        return Result.ok(cargoConfirmationService.save(cargoConfirmation));
    }

    @GetMapping("/shipment/{shipmentId}")
    public Result<List<CargoConfirmation>> findByShipmentId(@PathVariable Long shipmentId) {
        return Result.ok(cargoConfirmationService.findByShipmentId(shipmentId));
    }

    @PutMapping("/confirm/{id}")
    public Result<CargoConfirmation> confirm(@PathVariable Long id, @RequestParam String confirmerName) {
        CargoConfirmation cargoConfirmation = cargoConfirmationService.confirm(id, confirmerName);
        if (cargoConfirmation != null) {
            return Result.ok(cargoConfirmation);
        }
        return Result.fail("货物确认单不存在");
    }
}
