package com.oilfield.device.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.oilfield.common.dto.ValveControlDTO;
import com.oilfield.common.entity.Device;
import com.oilfield.common.entity.ValveControl;
import com.oilfield.device.mapper.DeviceMapper;
import com.oilfield.device.mapper.ValveControlMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DeviceService {
    @Autowired
    private DeviceMapper deviceMapper;
    @Autowired
    private ValveControlMapper valveControlMapper;

    public Page<Device> getDevicePage(Long wellId, String deviceType, int page, int size) {
        Page<Device> pageParam = new Page<>(page, size);
        QueryWrapper<Device> wrapper = new QueryWrapper<>();
        if (wellId != null) {
            wrapper.eq("well_id", wellId);
        }
        if (deviceType != null && !deviceType.isEmpty()) {
            wrapper.eq("device_type", deviceType);
        }
        wrapper.orderByDesc("create_time");
        return deviceMapper.selectPage(pageParam, wrapper);
    }

    public List<Device> getDevicesByWellId(Long wellId) {
        QueryWrapper<Device> wrapper = new QueryWrapper<>();
        wrapper.eq("well_id", wellId);
        return deviceMapper.selectList(wrapper);
    }

    public Device getDeviceById(Long id) {
        return deviceMapper.selectById(id);
    }

    public boolean controlValve(ValveControlDTO dto) {
        Device device = null;
        if (dto.getDeviceId() != null) {
            device = deviceMapper.selectById(dto.getDeviceId());
        } else if (dto.getDeviceNo() != null) {
            QueryWrapper<Device> wrapper = new QueryWrapper<>();
            wrapper.eq("device_no", dto.getDeviceNo());
            device = deviceMapper.selectOne(wrapper);
        }

        if (device == null) {
            return false;
        }

        int beforeStatus = device.getStatus();
        int afterStatus = dto.getAction();

        ValveControl control = new ValveControl();
        control.setWellId(dto.getWellId());
        control.setDeviceId(device.getId());
        control.setDeviceNo(device.getDeviceNo());
        control.setAction(dto.getAction());
        control.setBeforeStatus(beforeStatus);
        control.setAfterStatus(afterStatus);
        control.setOperator(dto.getOperator());
        control.setReason(dto.getReason());
        control.setOperateTime(LocalDateTime.now());
        control.setCreateTime(LocalDateTime.now());
        valveControlMapper.insert(control);

        device.setStatus(afterStatus);
        device.setUpdateTime(LocalDateTime.now());
        deviceMapper.updateById(device);

        return true;
    }

    public Page<ValveControl> getValveControlHistory(Long wellId, Long deviceId, int page, int size) {
        Page<ValveControl> pageParam = new Page<>(page, size);
        QueryWrapper<ValveControl> wrapper = new QueryWrapper<>();
        if (wellId != null) {
            wrapper.eq("well_id", wellId);
        }
        if (deviceId != null) {
            wrapper.eq("device_id", deviceId);
        }
        wrapper.orderByDesc("operate_time");
        return valveControlMapper.selectPage(pageParam, wrapper);
    }

    public boolean updateDeviceStatus(Long id, Integer status) {
        Device device = deviceMapper.selectById(id);
        if (device != null) {
            device.setStatus(status);
            device.setUpdateTime(LocalDateTime.now());
            deviceMapper.updateById(device);
            return true;
        }
        return false;
    }

    public boolean addDevice(Device device) {
        device.setCreateTime(LocalDateTime.now());
        device.setUpdateTime(LocalDateTime.now());
        return deviceMapper.insert(device) > 0;
    }

    public boolean updateDevice(Device device) {
        device.setUpdateTime(LocalDateTime.now());
        return deviceMapper.updateById(device) > 0;
    }

    public boolean deleteDevice(Long id) {
        return deviceMapper.deleteById(id) > 0;
    }
}
