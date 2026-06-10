package com.satellite.monitor.common.utils;

import cn.hutool.core.util.NumberUtil;
import com.satellite.monitor.common.entity.AttitudeData;
import com.satellite.monitor.common.entity.OrbitData;
import com.satellite.monitor.common.entity.TelemetryData;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class MLFeatureUtil {

    private MLFeatureUtil() {
    }

    public static Map<String, Double> extractTelemetryFeatures(TelemetryData data) {
        Map<String, Double> features = new HashMap<>();
        if (data == null) {
            return features;
        }
        features.put("batteryVoltage", safeDouble(data.getBatteryVoltage()));
        features.put("batteryCurrent", safeDouble(data.getBatteryCurrent()));
        features.put("temperature", safeDouble(data.getTemperature()));
        features.put("solarPanelVoltage", safeDouble(data.getSolarPanelVoltage()));
        features.put("solarPanelCurrent", safeDouble(data.getSolarPanelCurrent()));
        features.put("power", safeDouble(data.getBatteryVoltage()) * safeDouble(data.getBatteryCurrent()));
        features.put("solarPower", safeDouble(data.getSolarPanelVoltage()) * safeDouble(data.getSolarPanelCurrent()));
        return features;
    }

    public static Map<String, Double> extractAttitudeFeatures(AttitudeData data) {
        Map<String, Double> features = new HashMap<>();
        if (data == null) {
            return features;
        }
        features.put("rollAngle", safeDouble(data.getRollAngle()));
        features.put("pitchAngle", safeDouble(data.getPitchAngle()));
        features.put("yawAngle", safeDouble(data.getYawAngle()));
        features.put("rollRate", safeDouble(data.getRollRate()));
        features.put("pitchRate", safeDouble(data.getPitchRate()));
        features.put("yawRate", safeDouble(data.getYawRate()));
        features.put("attitudeMagnitude", Math.sqrt(
                Math.pow(safeDouble(data.getRollAngle()), 2) +
                Math.pow(safeDouble(data.getPitchAngle()), 2) +
                Math.pow(safeDouble(data.getYawAngle()), 2)
        ));
        features.put("rateMagnitude", Math.sqrt(
                Math.pow(safeDouble(data.getRollRate()), 2) +
                Math.pow(safeDouble(data.getPitchRate()), 2) +
                Math.pow(safeDouble(data.getYawRate()), 2)
        ));
        return features;
    }

    public static Map<String, Double> extractOrbitFeatures(OrbitData data) {
        Map<String, Double> features = new HashMap<>();
        if (data == null) {
            return features;
        }
        features.put("semiMajorAxis", safeDouble(data.getSemiMajorAxis()));
        features.put("eccentricity", safeDouble(data.getEccentricity()));
        features.put("inclination", safeDouble(data.getInclination()));
        features.put("raan", safeDouble(data.getRaan()));
        features.put("argPerigee", safeDouble(data.getArgPerigee()));
        features.put("trueAnomaly", safeDouble(data.getTrueAnomaly()));
        features.put("positionX", safeDouble(data.getPositionX()));
        features.put("positionY", safeDouble(data.getPositionY()));
        features.put("positionZ", safeDouble(data.getPositionZ()));
        features.put("velocityX", safeDouble(data.getVelocityX()));
        features.put("velocityY", safeDouble(data.getVelocityY()));
        features.put("velocityZ", safeDouble(data.getVelocityZ()));
        features.put("positionMagnitude", Math.sqrt(
                Math.pow(safeDouble(data.getPositionX()), 2) +
                Math.pow(safeDouble(data.getPositionY()), 2) +
                Math.pow(safeDouble(data.getPositionZ()), 2)
        ));
        features.put("velocityMagnitude", Math.sqrt(
                Math.pow(safeDouble(data.getVelocityX()), 2) +
                Math.pow(safeDouble(data.getVelocityY()), 2) +
                Math.pow(safeDouble(data.getVelocityZ()), 2)
        ));
        return features;
    }

    public static Map<String, Double> normalizeFeatures(Map<String, Double> features, Map<String, double[]> minMax) {
        Map<String, Double> normalized = new HashMap<>();
        if (features == null || minMax == null) {
            return normalized;
        }
        for (Map.Entry<String, Double> entry : features.entrySet()) {
            String key = entry.getKey();
            Double value = entry.getValue();
            double[] range = minMax.get(key);
            if (range != null && range.length == 2) {
                double min = range[0];
                double max = range[1];
                if (max != min) {
                    normalized.put(key, (value - min) / (max - min));
                } else {
                    normalized.put(key, 0.0);
                }
            } else {
                normalized.put(key, value);
            }
        }
        return normalized;
    }

    public static double[] toFeatureVector(Map<String, Double> features, List<String> featureOrder) {
        if (features == null || featureOrder == null) {
            return new double[0];
        }
        double[] vector = new double[featureOrder.size()];
        for (int i = 0; i < featureOrder.size(); i++) {
            vector[i] = safeDouble(features.get(featureOrder.get(i)));
        }
        return vector;
    }

    public static List<Double> calculateStatistics(List<Double> values) {
        List<Double> stats = new ArrayList<>();
        if (values == null || values.isEmpty()) {
            stats.add(0.0);
            stats.add(0.0);
            stats.add(0.0);
            stats.add(0.0);
            return stats;
        }
        double sum = 0.0;
        double min = Double.MAX_VALUE;
        double max = Double.MIN_VALUE;
        for (Double value : values) {
            double v = safeDouble(value);
            sum += v;
            min = Math.min(min, v);
            max = Math.max(max, v);
        }
        double mean = sum / values.size();
        double variance = 0.0;
        for (Double value : values) {
            variance += Math.pow(safeDouble(value) - mean, 2);
        }
        double std = Math.sqrt(variance / values.size());
        stats.add(mean);
        stats.add(std);
        stats.add(min);
        stats.add(max);
        return stats;
    }

    private static double safeDouble(Double value) {
        return value == null ? 0.0 : value;
    }
}
