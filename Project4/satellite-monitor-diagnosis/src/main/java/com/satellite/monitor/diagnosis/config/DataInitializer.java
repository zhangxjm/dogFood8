package com.satellite.monitor.diagnosis.config;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.satellite.monitor.common.entity.FaultAlert;
import com.satellite.monitor.diagnosis.mapper.FaultAlertMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Slf4j
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private FaultAlertMapper faultAlertMapper;

    @Override
    public void run(String... args) {
        initMockData();
        log.info("故障诊断服务模拟数据初始化完成");
    }

    private void initMockData() {
        LambdaQueryWrapper<FaultAlert> wrapper = new LambdaQueryWrapper<>();
        wrapper.last("LIMIT 1");
        if (faultAlertMapper.selectCount(wrapper) > 0) {
            log.info("故障告警数据已存在，跳过初始化");
            return;
        }

        log.info("开始初始化模拟故障告警数据");

        LocalDateTime now = LocalDateTime.now();

        FaultAlert alert1 = new FaultAlert();
        alert1.setSatelliteId(1001L);
        alert1.setFaultCode("ATT_FAULT_001");
        alert1.setFaultName("姿态角超限");
        alert1.setFaultLevel("严重");
        alert1.setFaultDescription("卫星滚动角偏差超过15度，可能导致姿态控制失控");
        alert1.setFaultSource("ATTITUDE");
        alert1.setStatus("已处理");
        alert1.setAlertTime(now.minusDays(3));
        alert1.setHandleTime(now.minusDays(3).plusHours(2));
        alert1.setHandleResult("已切换至备份姿态控制系统，姿态恢复正常");
        alert1.setCreateTime(now.minusDays(3));
        alert1.setUpdateTime(now.minusDays(3));
        faultAlertMapper.insert(alert1);

        FaultAlert alert2 = new FaultAlert();
        alert2.setSatelliteId(1002L);
        alert2.setFaultCode("ORB_FAULT_001");
        alert2.setFaultName("轨道参数异常");
        alert2.setFaultLevel("重要");
        alert2.setFaultDescription("卫星轨道半长轴偏差超过2%，需要进行轨道维持");
        alert2.setFaultSource("ORBIT");
        alert2.setStatus("已处理");
        alert2.setAlertTime(now.minusDays(2));
        alert2.setHandleTime(now.minusDays(2).plusHours(5));
        alert2.setHandleResult("已执行轨道机动，轨道参数恢复正常范围");
        alert2.setCreateTime(now.minusDays(2));
        alert2.setUpdateTime(now.minusDays(2));
        faultAlertMapper.insert(alert2);

        FaultAlert alert3 = new FaultAlert();
        alert3.setSatelliteId(1001L);
        alert3.setFaultCode("PLD_FAULT_001");
        alert3.setFaultName("载荷温度异常");
        alert3.setFaultLevel("一般");
        alert3.setFaultDescription("光学相机工作温度达到58度，接近上限");
        alert3.setFaultSource("PAYLOAD");
        alert3.setStatus("未处理");
        alert3.setAlertTime(now.minusHours(6));
        alert3.setCreateTime(now.minusHours(6));
        alert3.setUpdateTime(now.minusHours(6));
        faultAlertMapper.insert(alert3);

        FaultAlert alert4 = new FaultAlert();
        alert4.setSatelliteId(1003L);
        alert4.setFaultCode("ATT_FAULT_002");
        alert4.setFaultName("姿态角速度异常");
        alert4.setFaultLevel("警告");
        alert4.setFaultDescription("卫星偏航角速度轻微波动，暂不影响正常工作");
        alert4.setFaultSource("ATTITUDE");
        alert4.setStatus("未处理");
        alert4.setAlertTime(now.minusHours(2));
        alert4.setCreateTime(now.minusHours(2));
        alert4.setUpdateTime(now.minusHours(2));
        faultAlertMapper.insert(alert4);

        FaultAlert alert5 = new FaultAlert();
        alert5.setSatelliteId(1002L);
        alert5.setFaultCode("PLD_FAULT_002");
        alert5.setFaultName("通信载荷功耗波动");
        alert5.setFaultLevel("一般");
        alert5.setFaultDescription("通信转发器功耗出现周期性波动，可能存在电源问题");
        alert5.setFaultSource("PAYLOAD");
        alert5.setStatus("已处理");
        alert5.setAlertTime(now.minusDays(1));
        alert5.setHandleTime(now.minusDays(1).plusHours(8));
        alert5.setHandleResult("已切换至备用电源模块，功耗恢复稳定");
        alert5.setCreateTime(now.minusDays(1));
        alert5.setUpdateTime(now.minusDays(1));
        faultAlertMapper.insert(alert5);

        FaultAlert alert6 = new FaultAlert();
        alert6.setSatelliteId(1003L);
        alert6.setFaultCode("ORB_FAULT_002");
        alert6.setFaultName("轨道倾角微小偏差");
        alert6.setFaultLevel("警告");
        alert6.setFaultDescription("轨道倾角检测到0.5度偏差，在允许范围内但需持续关注");
        alert6.setFaultSource("ORBIT");
        alert6.setStatus("未处理");
        alert6.setAlertTime(now.minusMinutes(30));
        alert6.setCreateTime(now.minusMinutes(30));
        alert6.setUpdateTime(now.minusMinutes(30));
        faultAlertMapper.insert(alert6);

        log.info("模拟故障告警数据初始化完成，共插入6条记录");
    }
}
