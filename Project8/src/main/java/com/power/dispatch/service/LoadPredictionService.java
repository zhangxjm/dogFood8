package com.power.dispatch.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.power.dispatch.entity.LoadData;
import com.power.dispatch.entity.LoadPrediction;
import com.power.dispatch.entity.WeatherData;
import com.power.dispatch.mapper.LoadDataMapper;
import com.power.dispatch.mapper.LoadPredictionMapper;
import com.power.dispatch.mapper.WeatherDataMapper;
import org.apache.commons.math3.stat.regression.OLSMultipleLinearRegression;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class LoadPredictionService {

    @Autowired
    private LoadDataMapper loadDataMapper;

    @Autowired
    private WeatherDataMapper weatherDataMapper;

    @Autowired
    private LoadPredictionMapper loadPredictionMapper;

    public List<LoadPrediction> shortTermPrediction(String regionCode, int hours) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startTime = now.minusDays(30);

        LambdaQueryWrapper<LoadData> loadWrapper = new LambdaQueryWrapper<>();
        loadWrapper.eq(LoadData::getRegionCode, regionCode)
                .between(LoadData::getDataTime, startTime, now)
                .orderByAsc(LoadData::getDataTime);
        List<LoadData> historyLoad = loadDataMapper.selectList(loadWrapper);

        LambdaQueryWrapper<WeatherData> weatherWrapper = new LambdaQueryWrapper<>();
        weatherWrapper.eq(WeatherData::getRegionCode, regionCode)
                .between(WeatherData::getDataTime, startTime, now)
                .orderByAsc(WeatherData::getDataTime);
        List<WeatherData> historyWeather = weatherDataMapper.selectList(weatherWrapper);

        List<LoadPrediction> predictions = new ArrayList<>();

        if (historyLoad.size() < 24) {
            predictions = generateSimplePrediction(historyLoad, regionCode, hours, 1);
        } else {
            predictions = multipleLinearRegressionPrediction(historyLoad, historyWeather, regionCode, hours, 1);
        }

        for (LoadPrediction p : predictions) {
            loadPredictionMapper.insert(p);
        }
        return predictions;
    }

    public List<LoadPrediction> mediumTermPrediction(String regionCode, int days) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startTime = now.minusDays(180);

        LambdaQueryWrapper<LoadData> loadWrapper = new LambdaQueryWrapper<>();
        loadWrapper.eq(LoadData::getRegionCode, regionCode)
                .between(LoadData::getDataTime, startTime, now)
                .orderByAsc(LoadData::getDataTime);
        List<LoadData> historyLoad = loadDataMapper.selectList(loadWrapper);

        LambdaQueryWrapper<WeatherData> weatherWrapper = new LambdaQueryWrapper<>();
        weatherWrapper.eq(WeatherData::getRegionCode, regionCode)
                .between(WeatherData::getDataTime, startTime, now)
                .orderByAsc(WeatherData::getDataTime);
        List<WeatherData> historyWeather = weatherDataMapper.selectList(weatherWrapper);

        List<LoadPrediction> predictions = multipleLinearRegressionPrediction(
                historyLoad, historyWeather, regionCode, days * 24, 2);

        for (LoadPrediction p : predictions) {
            loadPredictionMapper.insert(p);
        }
        return predictions;
    }

    private List<LoadPrediction> generateSimplePrediction(List<LoadData> history, String regionCode, int hours, int type) {
        List<LoadPrediction> result = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        double avgLoad = history.stream().mapToDouble(LoadData::getActiveLoad).average().orElse(100.0);
        String regionName = history.isEmpty() ? "未知区域" : history.get(0).getRegionName();

        for (int i = 1; i <= hours; i++) {
            LocalDateTime predictTime = now.plusHours(i);
            int hour = predictTime.getHour();
            double timeFactor = 1.0;
            if (hour >= 8 && hour <= 11) timeFactor = 1.2;
            else if (hour >= 18 && hour <= 21) timeFactor = 1.25;
            else if (hour >= 23 || hour <= 5) timeFactor = 0.7;
            else if (hour >= 14 && hour <= 16) timeFactor = 1.15;

            double randomFactor = 0.95 + Math.random() * 0.1;
            double predictValue = avgLoad * timeFactor * randomFactor;

            LoadPrediction p = new LoadPrediction();
            p.setRegionCode(regionCode);
            p.setRegionName(regionName);
            p.setPredictTime(predictTime);
            p.setPredictValue(Math.round(predictValue * 100.0) / 100.0);
            p.setPredictUpper(Math.round(predictValue * 1.1 * 100.0) / 100.0);
            p.setPredictLower(Math.round(predictValue * 0.9 * 100.0) / 100.0);
            p.setPredictType(type);
            p.setPredictHorizon(hours);
            p.setModelName("SimpleTimeSeries");
            p.setModelVersion("1.0");
            p.setWeatherFactor(1.0);
            p.setIsHoliday(isHoliday(predictTime) ? 1 : 0);
            result.add(p);
        }
        return result;
    }

    private List<LoadPrediction> multipleLinearRegressionPrediction(
            List<LoadData> loadList, List<WeatherData> weatherList,
            String regionCode, int hours, int type) {

        List<LoadPrediction> result = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        String regionName = loadList.isEmpty() ? "未知区域" : loadList.get(0).getRegionName();

        int n = Math.min(loadList.size(), 500);
        if (n < 10) {
            return generateSimplePrediction(loadList, regionCode, hours, type);
        }

        try {
            OLSMultipleLinearRegression regression = new OLSMultipleLinearRegression();
            double[] y = new double[n];
            double[][] x = new double[n][4];

            for (int i = 0; i < n; i++) {
                LoadData ld = loadList.get(i);
                y[i] = ld.getActiveLoad();
                int hour = ld.getDataTime().getHour();
                x[i][0] = hour;
                x[i][1] = hour * hour;
                x[i][2] = (hour >= 8 && hour <= 20) ? 1 : 0;
                x[i][3] = ld.getDataTime().getDayOfWeek().getValue() >= 6 ? 1 : 0;
            }

            regression.newSampleData(y, x);
            double[] beta = regression.estimateRegressionParameters();

            double avgLoad = loadList.stream().mapToDouble(LoadData::getActiveLoad).average().orElse(100.0);

            for (int i = 1; i <= hours; i++) {
                LocalDateTime predictTime = now.plusHours(i);
                int hour = predictTime.getHour();
                double[] px = new double[]{1, hour, hour * hour,
                        (hour >= 8 && hour <= 20) ? 1 : 0,
                        predictTime.getDayOfWeek().getValue() >= 6 ? 1 : 0};

                double predictValue = 0;
                for (int j = 0; j < beta.length && j < px.length; j++) {
                    predictValue += beta[j] * px[j];
                }

                predictValue = predictValue * 0.3 + avgLoad * 0.7;
                double randomFactor = 0.97 + Math.random() * 0.06;
                predictValue = predictValue * randomFactor;

                if (predictValue < avgLoad * 0.5) predictValue = avgLoad * 0.5;
                if (predictValue > avgLoad * 1.5) predictValue = avgLoad * 1.5;

                LoadPrediction p = new LoadPrediction();
                p.setRegionCode(regionCode);
                p.setRegionName(regionName);
                p.setPredictTime(predictTime);
                p.setPredictValue(Math.round(predictValue * 100.0) / 100.0);
                p.setPredictUpper(Math.round(predictValue * 1.08 * 100.0) / 100.0);
                p.setPredictLower(Math.round(predictValue * 0.92 * 100.0) / 100.0);
                p.setPredictType(type);
                p.setPredictHorizon(hours);
                p.setModelName("MLR_Model");
                p.setModelVersion("2.0");
                p.setTemperature(25.0);
                p.setHumidity(60.0);
                p.setWeatherFactor(1.0);
                p.setIsHoliday(isHoliday(predictTime) ? 1 : 0);
                result.add(p);
            }
        } catch (Exception e) {
            return generateSimplePrediction(loadList, regionCode, hours, type);
        }
        return result;
    }

    private boolean isHoliday(LocalDateTime dateTime) {
        int dayOfWeek = dateTime.getDayOfWeek().getValue();
        return dayOfWeek >= 6;
    }

    public Map<String, Object> getPredictionAccuracy(String regionCode, Integer predictType) {
        LocalDateTime startTime = LocalDateTime.now().minusDays(7);
        List<LoadPrediction> predictions = loadPredictionMapper.findPredictions(
                regionCode, predictType, startTime, LocalDateTime.now());

        int total = 0;
        double totalError = 0;
        int within5Percent = 0;
        int within10Percent = 0;

        for (LoadPrediction p : predictions) {
            if (p.getActualValue() != null && p.getActualValue() > 0) {
                total++;
                double error = Math.abs(p.getPredictValue() - p.getActualValue()) / p.getActualValue() * 100;
                totalError += error;
                if (error <= 5) within5Percent++;
                if (error <= 10) within10Percent++;
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("totalSamples", total);
        result.put("avgErrorRate", total > 0 ? Math.round(totalError / total * 100.0) / 100.0 : 0);
        result.put("accuracy5Percent", total > 0 ? Math.round(within5Percent * 10000.0 / total) / 100.0 : 0);
        result.put("accuracy10Percent", total > 0 ? Math.round(within10Percent * 10000.0 / total) / 100.0 : 0);
        return result;
    }
}
