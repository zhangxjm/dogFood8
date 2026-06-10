package com.satellite.monitor.common.utils;

import cn.hutool.core.util.HexUtil;
import cn.hutool.core.util.StrUtil;
import com.alibaba.fastjson.JSON;
import com.alibaba.fastjson.JSONObject;
import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.entity.PayloadData;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class DataParserUtil {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private DataParserUtil() {
    }

    public static Map<String, Object> parseHexTelemetry(String hexData) {
        Map<String, Object> result = new HashMap<>();
        if (StrUtil.isBlank(hexData)) {
            return result;
        }
        try {
            byte[] bytes = HexUtil.decodeHex(hexData);
            if (bytes.length >= 24) {
                ByteBuffer buffer = ByteBuffer.wrap(bytes).order(ByteOrder.BIG_ENDIAN);
                result.put("batteryVoltage", buffer.getDouble(0));
                result.put("batteryCurrent", buffer.getDouble(8));
                result.put("temperature", buffer.getDouble(16));
                if (bytes.length >= 40) {
                    result.put("solarPanelVoltage", buffer.getDouble(24));
                    result.put("solarPanelCurrent", buffer.getDouble(32));
                }
            }
        } catch (Exception e) {
            result.put("rawData", hexData);
        }
        result.put("rawData", hexData);
        result.put("parseTime", LocalDateTime.now().format(DATE_TIME_FORMATTER));
        return result;
    }

    public static AttitudeData parseAttitudeData(String hexData, Long satelliteId) {
        AttitudeData attitude = new AttitudeData();
        attitude.setSatelliteId(satelliteId);
        if (StrUtil.isBlank(hexData)) {
            attitude.setRollAngle(0.0);
            attitude.setPitchAngle(0.0);
            attitude.setYawAngle(0.0);
            attitude.setRollRate(0.0);
            attitude.setPitchRate(0.0);
            attitude.setYawRate(0.0);
            attitude.setControlMode("UNKNOWN");
            return attitude;
        }
        try {
            byte[] bytes = HexUtil.decodeHex(hexData);
            ByteBuffer buffer = ByteBuffer.wrap(bytes).order(ByteOrder.BIG_ENDIAN);
            if (bytes.length >= 48) {
                attitude.setRollAngle(buffer.getDouble(0));
                attitude.setPitchAngle(buffer.getDouble(8));
                attitude.setYawAngle(buffer.getDouble(16));
                attitude.setRollRate(buffer.getDouble(24));
                attitude.setPitchRate(buffer.getDouble(32));
                attitude.setYawRate(buffer.getDouble(40));
            }
            if (bytes.length >= 56) {
                int modeValue = buffer.getInt(48);
                attitude.setControlMode(parseControlMode(modeValue));
            }
        } catch (Exception e) {
            attitude.setRollAngle(0.0);
            attitude.setPitchAngle(0.0);
            attitude.setYawAngle(0.0);
            attitude.setRollRate(0.0);
            attitude.setPitchRate(0.0);
            attitude.setYawRate(0.0);
            attitude.setControlMode("UNKNOWN");
        }
        attitude.setCollectTime(LocalDateTime.now());
        attitude.setCreateTime(LocalDateTime.now());
        return attitude;
    }

    public static OrbitData parseOrbitData(String hexData, Long satelliteId) {
        OrbitData orbit = new OrbitData();
        orbit.setSatelliteId(satelliteId);
        if (StrUtil.isBlank(hexData)) {
            orbit.setSemiMajorAxis(0.0);
            orbit.setEccentricity(0.0);
            orbit.setInclination(0.0);
            orbit.setRaan(0.0);
            orbit.setArgPerigee(0.0);
            orbit.setTrueAnomaly(0.0);
            orbit.setPositionX(0.0);
            orbit.setPositionY(0.0);
            orbit.setPositionZ(0.0);
            orbit.setVelocityX(0.0);
            orbit.setVelocityY(0.0);
            orbit.setVelocityZ(0.0);
            return orbit;
        }
        try {
            byte[] bytes = HexUtil.decodeHex(hexData);
            ByteBuffer buffer = ByteBuffer.wrap(bytes).order(ByteOrder.BIG_ENDIAN);
            if (bytes.length >= 48) {
                orbit.setSemiMajorAxis(buffer.getDouble(0));
                orbit.setEccentricity(buffer.getDouble(8));
                orbit.setInclination(buffer.getDouble(16));
                orbit.setRaan(buffer.getDouble(24));
                orbit.setArgPerigee(buffer.getDouble(32));
                orbit.setTrueAnomaly(buffer.getDouble(40));
            }
            if (bytes.length >= 96) {
                orbit.setPositionX(buffer.getDouble(48));
                orbit.setPositionY(buffer.getDouble(56));
                orbit.setPositionZ(buffer.getDouble(64));
                orbit.setVelocityX(buffer.getDouble(72));
                orbit.setVelocityY(buffer.getDouble(80));
                orbit.setVelocityZ(buffer.getDouble(88));
            }
        } catch (Exception e) {
            orbit.setSemiMajorAxis(0.0);
            orbit.setEccentricity(0.0);
            orbit.setInclination(0.0);
            orbit.setRaan(0.0);
            orbit.setArgPerigee(0.0);
            orbit.setTrueAnomaly(0.0);
            orbit.setPositionX(0.0);
            orbit.setPositionY(0.0);
            orbit.setPositionZ(0.0);
            orbit.setVelocityX(0.0);
            orbit.setVelocityY(0.0);
            orbit.setVelocityZ(0.0);
        }
        orbit.setCollectTime(LocalDateTime.now());
        orbit.setCreateTime(LocalDateTime.now());
        return orbit;
    }

    public static PayloadData parsePayloadData(String hexData, Long satelliteId) {
        PayloadData payload = new PayloadData();
        payload.setSatelliteId(satelliteId);
        if (StrUtil.isBlank(hexData)) {
            payload.setPayloadName("UNKNOWN");
            payload.setPayloadType("UNKNOWN");
            payload.setPayloadStatus("OFFLINE");
            payload.setOperatingTemperature(0.0);
            payload.setPowerConsumption(0.0);
            payload.setDataOutput("");
            return payload;
        }
        try {
            byte[] bytes = HexUtil.decodeHex(hexData);
            ByteBuffer buffer = ByteBuffer.wrap(bytes).order(ByteOrder.BIG_ENDIAN);
            int offset = 0;
            if (bytes.length >= 4) {
                int nameLen = buffer.getInt(offset);
                offset += 4;
                if (bytes.length >= offset + nameLen) {
                    byte[] nameBytes = new byte[nameLen];
                    System.arraycopy(bytes, offset, nameBytes, 0, nameLen);
                    payload.setPayloadName(new String(nameBytes, StandardCharsets.UTF_8));
                    offset += nameLen;
                }
            }
            if (bytes.length >= offset + 4) {
                int typeLen = buffer.getInt(offset);
                offset += 4;
                if (bytes.length >= offset + typeLen) {
                    byte[] typeBytes = new byte[typeLen];
                    System.arraycopy(bytes, offset, typeBytes, 0, typeLen);
                    payload.setPayloadType(new String(typeBytes, StandardCharsets.UTF_8));
                    offset += typeLen;
                }
            }
            if (bytes.length >= offset + 4) {
                int statusValue = buffer.getInt(offset);
                payload.setPayloadStatus(parsePayloadStatus(statusValue));
                offset += 4;
            }
            if (bytes.length >= offset + 8) {
                payload.setOperatingTemperature(buffer.getDouble(offset));
                offset += 8;
            }
            if (bytes.length >= offset + 8) {
                payload.setPowerConsumption(buffer.getDouble(offset));
                offset += 8;
            }
            if (bytes.length >= offset + 4) {
                int outputLen = buffer.getInt(offset);
                offset += 4;
                if (bytes.length >= offset + outputLen) {
                    byte[] outputBytes = new byte[outputLen];
                    System.arraycopy(bytes, offset, outputBytes, 0, outputLen);
                    payload.setDataOutput(new String(outputBytes, StandardCharsets.UTF_8));
                }
            }
        } catch (Exception e) {
            payload.setPayloadName("UNKNOWN");
            payload.setPayloadType("UNKNOWN");
            payload.setPayloadStatus("OFFLINE");
            payload.setOperatingTemperature(0.0);
            payload.setPowerConsumption(0.0);
            payload.setDataOutput("");
        }
        payload.setCollectTime(LocalDateTime.now());
        payload.setCreateTime(LocalDateTime.now());
        return payload;
    }

    private static String parseControlMode(int mode) {
        switch (mode) {
            case 1:
                return "STABILIZED";
            case 2:
                return "POINTING";
            case 3:
                return "SPIN";
            default:
                return "UNKNOWN";
        }
    }

    private static String parsePayloadStatus(int status) {
        switch (status) {
            case 1:
                return "ONLINE";
            case 2:
                return "STANDBY";
            case 3:
                return "ERROR";
            default:
                return "OFFLINE";
        }
    }

    public static Map<String, Object> parseJsonTelemetry(String jsonData) {
        Map<String, Object> result = new HashMap<>();
        if (StrUtil.isBlank(jsonData)) {
            return result;
        }
        try {
            JSONObject jsonObject = JSON.parseObject(jsonData);
            result.putAll(jsonObject.getInnerMap());
        } catch (Exception e) {
            result.put("rawData", jsonData);
        }
        result.put("parseTime", LocalDateTime.now().format(DATE_TIME_FORMATTER));
        return result;
    }

    public static List<Map<String, Object>> parseBatchTelemetry(List<String> dataList, String format) {
        List<Map<String, Object>> result = new ArrayList<>();
        if (dataList == null || dataList.isEmpty()) {
            return result;
        }
        for (String data : dataList) {
            if ("HEX".equalsIgnoreCase(format)) {
                result.add(parseHexTelemetry(data));
            } else {
                result.add(parseJsonTelemetry(data));
            }
        }
        return result;
    }

    public static String formatDateTime(LocalDateTime dateTime) {
        if (dateTime == null) {
            return null;
        }
        return dateTime.format(DATE_TIME_FORMATTER);
    }

    public static LocalDateTime parseDateTime(String dateTimeStr) {
        if (StrUtil.isBlank(dateTimeStr)) {
            return null;
        }
        return LocalDateTime.parse(dateTimeStr, DATE_TIME_FORMATTER);
    }
}
