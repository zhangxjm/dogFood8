package com.oilfield.processing.feign;

import com.oilfield.common.dto.ValveControlDTO;
import com.oilfield.common.result.Result;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "oilfield-device-control", fallback = DeviceControlFeignFallback.class)
public interface DeviceControlFeign {
    @PostMapping("/api/device/valve/control")
    Result<String> controlValve(@RequestBody ValveControlDTO dto);
}
