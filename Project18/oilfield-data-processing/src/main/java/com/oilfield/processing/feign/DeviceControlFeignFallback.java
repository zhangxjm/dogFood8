package com.oilfield.processing.feign;

import com.oilfield.common.dto.ValveControlDTO;
import com.oilfield.common.result.Result;
import org.springframework.stereotype.Component;

@Component
public class DeviceControlFeignFallback implements DeviceControlFeign {
    @Override
    public Result<String> controlValve(ValveControlDTO dto) {
        return Result.error("Device control service unavailable");
    }
}
