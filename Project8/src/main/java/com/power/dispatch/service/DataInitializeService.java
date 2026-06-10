package com.power.dispatch.service;

import com.power.dispatch.entity.*;
import com.power.dispatch.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Random;

@Service
public class DataInitializeService {

    @Autowired
    private RegionInfoMapper regionInfoMapper;

    @Autowired
    private SubstationMapper substationMapper;

    @Autowired
    private LoadDataMapper loadDataMapper;

    @Autowired
    private WeatherDataMapper weatherDataMapper;

    @Autowired
    private IndustrialConsumptionMapper industrialConsumptionMapper;

    private static final String[][] REGIONS = {
            {"R001", "朝阳区", "1000", "40.0", "116.45", "39.92"},
            {"R002", "海淀区", "1000", "43.1", "116.29", "39.95"},
            {"R003", "丰台区", "1000", "30.6", "116.28", "39.85"},
            {"R004", "东城区", "1000", "41.8", "116.42", "39.92"},
            {"R005", "西城区", "1000", "50.7", "116.36", "39.91"},
            {"R006", "通州区", "1000", "184.0", "116.65", "39.90"},
            {"R007", "昌平区", "1000", "134.4", "116.23", "40.22"},
            {"R008", "大兴区", "1000", "103.6", "116.33", "39.72"}
    };

    private static final String[] SUBSTATION_TYPES = {"枢纽变电站", "区域变电站", "用户变电站", "开关站"};
    private static final String[] TRANSFORMER_MODELS = {"S11-50000/220", "S13-31500/110", "SZ11-20000/110", "S11-10000/35"};
    private static final String[] INDUSTRY_TYPES = {"钢铁冶金", "石油化工", "机械制造", "电子信息", "纺织服装", "食品加工", "建材工业", "汽车制造"};

    public void initializeBasicData() {
        initializeRegions();
        initializeSubstations();
        initializeLoadData(30);
        initializeWeatherData(30);
        initializeIndustrialConsumption(30);
    }

    private void initializeRegions() {
        Long count = regionInfoMapper.selectCount(null);
        if (count > 0) return;

        for (String[] r : REGIONS) {
            RegionInfo region = new RegionInfo();
            region.setRegionCode(r[0]);
            region.setRegionName(r[1]);
            region.setParentCode(r[2]);
            region.setRegionLevel(2);
            region.setArea(Double.parseDouble(r[3]));
            region.setPopulation(Math.round(500000 + Math.random() * 2000000));
            region.setLongitude(Double.parseDouble(r[4]));
            region.setLatitude(Double.parseDouble(r[5]));
            region.setDescription(r[1] + "电力供电区域");
            region.setStatus(1);
            region.setCreateTime(LocalDateTime.now());
            regionInfoMapper.insert(region);
        }
    }

    private void initializeSubstations() {
        Long count = substationMapper.selectCount(null);
        if (count > 0) return;

        Random random = new Random();
        int id = 1;
        for (String[] r : REGIONS) {
            int substationCount = 4 + random.nextInt(4);
            for (int i = 1; i <= substationCount; i++) {
                Substation substation = new Substation();
                substation.setStationCode("SS" + String.format("%03d", id++));
                substation.setStationName(r[1] + (i == 1 ? "中心" : i) + "变电站");
                substation.setStationType(SUBSTATION_TYPES[random.nextInt(SUBSTATION_TYPES.length)]);
                substation.setRegionCode(r[0]);
                substation.setRegionName(r[1]);
                substation.setAddress(r[1] + "某某路" + (100 + random.nextInt(900)) + "号");
                substation.setLongitude(Double.parseDouble(r[4]) + (random.nextDouble() - 0.5) * 0.1);
                substation.setLatitude(Double.parseDouble(r[5]) + (random.nextDouble() - 0.5) * 0.1);
                int[] capacities = {50000, 31500, 20000, 10000};
                double capacity = capacities[random.nextInt(capacities.length)];
                substation.setRatedCapacity(capacity);
                double currentLoad = capacity * (0.4 + random.nextDouble() * 0.5);
                substation.setCurrentLoad(Math.round(currentLoad * 100.0) / 100.0);
                substation.setLoadRate(Math.round(currentLoad / capacity * 10000.0) / 100.0);
                int[] voltages = {220, 110, 35, 10};
                substation.setVoltageLevel(voltages[random.nextInt(voltages.length)]);
                substation.setTransformerModel(TRANSFORMER_MODELS[random.nextInt(TRANSFORMER_MODELS.length)]);
                substation.setRunStatus(random.nextDouble() > 0.1 ? 1 : (random.nextDouble() > 0.5 ? 0 : 3));
                substation.setControlStatus(random.nextInt(4));
                substation.setSwitchStatus(random.nextDouble() > 0.1 ? 1 : 0);
                substation.setRemark("正常运行");
                substation.setCreateTime(LocalDateTime.now());
                substation.setUpdateTime(LocalDateTime.now());
                substationMapper.insert(substation);
            }
        }
    }

    private void initializeLoadData(int days) {
        Long count = loadDataMapper.selectCount(null);
        if (count > 0) return;

        Random random = new Random();
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(days);

        while (startTime.isBefore(endTime)) {
            for (String[] r : REGIONS) {
                int hour = startTime.getHour();
                double baseFactor = 1.0;
                if (hour >= 8 && hour <= 11) baseFactor = 1.15;
                else if (hour >= 18 && hour <= 21) baseFactor = 1.25;
                else if (hour >= 23 || hour <= 5) baseFactor = 0.65;
                else if (hour >= 14 && hour <= 16) baseFactor = 1.1;
                else baseFactor = 0.95;

                double weekendFactor = startTime.getDayOfWeek().getValue() >= 6 ? 0.9 : 1.0;
                double base = 500 + random.nextInt(300);
                double activeLoad = base * baseFactor * weekendFactor * (0.95 + random.nextDouble() * 0.1);
                double reactiveLoad = activeLoad * (0.15 + random.nextDouble() * 0.15);

                LoadData load = new LoadData();
                load.setRegionCode(r[0]);
                load.setRegionName(r[1]);
                load.setDataTime(startTime);
                load.setActiveLoad(Math.round(activeLoad * 100.0) / 100.0);
                load.setReactiveLoad(Math.round(reactiveLoad * 100.0) / 100.0);
                load.setVoltage(Math.round((220 + random.nextGaussian() * 5) * 100.0) / 100.0);
                load.setCurrent(Math.round((activeLoad / 220 * 1000) * 100.0) / 100.0);
                double pf = 0.85 + random.nextDouble() * 0.13;
                load.setPowerFactor(Math.round(pf * 1000.0) / 1000.0);
                load.setFrequency(Math.round((50 + random.nextGaussian() * 0.1) * 100.0) / 100.0);
                double rate = activeLoad / (base * 1.25);
                load.setLoadLevel(rate > 0.9 ? 3 : (rate > 0.7 ? 2 : (rate > 0.5 ? 1 : 0)));
                load.setCreateTime(LocalDateTime.now());
                loadDataMapper.insert(load);
            }
            startTime = startTime.plusHours(1);
        }
    }

    private void initializeWeatherData(int days) {
        Long count = weatherDataMapper.selectCount(null);
        if (count > 0) return;

        Random random = new Random();
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(days);
        String[] weatherDescs = {"晴", "多云", "阴", "小雨", "中雨", "雷阵雨"};

        while (startTime.isBefore(endTime)) {
            for (String[] r : REGIONS) {
                int month = startTime.getMonthValue();
                int hour = startTime.getHour();
                double baseTemp = 10 + month * 1.5;
                double dayFactor = hour >= 6 && hour <= 18 ?
                        Math.sin((hour - 6) * Math.PI / 12) : 0.2;
                double temperature = baseTemp + dayFactor * 12 + random.nextGaussian() * 2;
                double humidity = 40 + dayFactor * (-20) + random.nextDouble() * 30;
                int weatherType = random.nextInt(6);

                WeatherData weather = new WeatherData();
                weather.setRegionCode(r[0]);
                weather.setRegionName(r[1]);
                weather.setDataTime(startTime);
                weather.setTemperature(Math.round(temperature * 10.0) / 10.0);
                weather.setHumidity(Math.round(Math.min(100, Math.max(20, humidity)) * 10.0) / 10.0);
                weather.setWindSpeed(Math.round(random.nextDouble() * 15 * 10.0) / 10.0);
                weather.setWindDirection(random.nextInt(8));
                weather.setPressure(Math.round((1013 + random.nextGaussian() * 10) * 10.0) / 10.0);
                weather.setPrecipitation(weatherType >= 3 ? Math.round(random.nextDouble() * 50 * 10.0) / 10.0 : 0.0);
                weather.setWeatherType(weatherType);
                weather.setWeatherDesc(weatherDescs[weatherType]);
                weather.setCreateTime(LocalDateTime.now());
                weatherDataMapper.insert(weather);
            }
            startTime = startTime.plusHours(3);
        }
    }

    private void initializeIndustrialConsumption(int days) {
        Long count = industrialConsumptionMapper.selectCount(null);
        if (count > 0) return;

        Random random = new Random();
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(days);
        String[][] enterprises = generateEnterprises();

        while (startTime.isBefore(endTime)) {
            if (startTime.getHour() == 0) {
                for (String[] ent : enterprises) {
                    double baseConsumption = 100 + random.nextInt(900);
                    int hour = 10 + random.nextInt(4);
                    double peakLoad = baseConsumption / 20;
                    double valleyLoad = peakLoad * 0.3;

                    IndustrialConsumption ic = new IndustrialConsumption();
                    ic.setEnterpriseCode(ent[0]);
                    ic.setEnterpriseName(ent[1]);
                    ic.setIndustryType(ent[2]);
                    ic.setRegionCode(ent[3]);
                    ic.setDataTime(startTime);
                    double ap = baseConsumption / 24 * (0.8 + random.nextDouble() * 0.4);
                    ic.setActivePower(Math.round(ap * 100.0) / 100.0);
                    ic.setReactivePower(Math.round(ap * 0.3 * 100.0) / 100.0);
                    ic.setVoltage(Math.round((10 + random.nextGaussian() * 0.3) * 100.0) / 100.0);
                    ic.setCurrent(Math.round(ap / 10 * 100.0) / 100.0);
                    ic.setPowerFactor(Math.round((0.82 + random.nextDouble() * 0.15) * 1000.0) / 1000.0);
                    ic.setDailyConsumption(Math.round(baseConsumption * 100.0) / 100.0);
                    ic.setPeakLoad(Math.round(peakLoad * 100.0) / 100.0);
                    ic.setValleyLoad(Math.round(valleyLoad * 100.0) / 100.0);
                    ic.setIsAbnormal(0);
                    ic.setAbnormalType(null);
                    ic.setCreateTime(LocalDateTime.now());
                    industrialConsumptionMapper.insert(ic);
                }
            }
            startTime = startTime.plusHours(1);
        }
    }

    private String[][] generateEnterprises() {
        String[][] result = new String[40][4];
        Random random = new Random();
        int idx = 0;
        for (String industry : INDUSTRY_TYPES) {
            for (int i = 1; i <= 5; i++) {
                int rIdx = random.nextInt(REGIONS.length);
                result[idx][0] = "ENT" + String.format("%04d", idx + 1);
                result[idx][1] = industry + "集团" + (i == 1 ? "股份" : i) + "有限公司";
                result[idx][2] = industry;
                result[idx][3] = REGIONS[rIdx][0];
                idx++;
            }
        }
        return result;
    }
}
