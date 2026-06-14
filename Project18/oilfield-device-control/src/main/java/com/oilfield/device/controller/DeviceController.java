package com.oilfield.device.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.oilfield.common.dto.ValveControlDTO;
import com.oilfield.common.entity.Device;
import com.oilfield.common.entity.ValveControl;
import com.oilfield.common.result.Result;
import com.oilfield.device.service.DeviceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/device")
public class DeviceController {
    @Autowired
    private DeviceService deviceService;

    @GetMapping("/page")
    public Result<Page<Device>> getDevicePage(
            @RequestParam(required = false) Long wellId,
            @RequestParam(required = false) String deviceType,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(deviceService.getDevicePage(wellId, deviceType, page, size));
    }

    @GetMapping("/well/{wellId}")
    public Result<List<Device>> getDevicesByWellId(@PathVariable Long wellId) {
        return Result.success(deviceService.getDevicesByWellId(wellId));
    }

    @GetMapping("/{id}")
    public Result<Device> getDeviceById(@PathVariable Long id) {
        return Result.success(deviceService.getDeviceById(id));
    }

    @PostMapping("/valve/control")
    public Result<String> controlValve(@RequestBody ValveControlDTO dto) {
        boolean success = deviceService.controlValve(dto);
        return success ? Result.success("Valve controlled successfully") : Result.error("Device not found");
    }

    @GetMapping("/valve/history")
    public Result<Page<ValveControl>> getValveControlHistory(
            @RequestParam(required = false) Long wellId,
            @RequestParam(required = false) Long deviceId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(deviceService.getValveControlHistory(wellId, deviceId, page, size));
    }

    @PostMapping("/status")
    public Result<String> updateDeviceStatus(@RequestParam Long id, @RequestParam Integer status) {
        boolean success = deviceService.updateDeviceStatus(id, status);
        return success ? Result.success("Device status updated successfully") : Result.error("Device not found");
    }

    @PostMapping("/add")
    public Result<String> addDevice(@RequestBody Device device) {
        boolean success = deviceService.addDevice(device);
        return success ? Result.success("Device added successfully") : Result.error("Failed to add device");
    }

    @PostMapping("/update")
    public Result<String> updateDevice(@RequestBody Device device) {
        boolean success = deviceService.updateDevice(device);
        return success ? Result.success("Device updated successfully") : Result.error("Failed to update device");
    }

    @DeleteMapping("/{id}")
    public Result<String> deleteDevice(@PathVariable Long id) {
        boolean success = deviceService.deleteDevice(id);
        return success ? Result.success("Device deleted successfully") : Result.error("Failed to delete device");
    }
}
