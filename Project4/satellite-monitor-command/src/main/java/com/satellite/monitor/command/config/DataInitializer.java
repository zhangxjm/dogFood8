package com.satellite.monitor.command.config;

import cn.hutool.crypto.SecureUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.satellite.monitor.command.entity.CommandRecord;
import com.satellite.monitor.command.mapper.CommandRecordMapper;
import com.satellite.monitor.common.enums.CommandStatusEnum;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Slf4j
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private CommandRecordMapper commandRecordMapper;

    @Value("${command.operator-sign-secret:SatelliteMonitorOperatorSecret2024}")
    private String operatorSignSecret;

    @Override
    public void run(String... args) {
        log.info("开始初始化指令模拟数据");

        String[] operators = {"OP001", "OP002", "OP003"};
        Long[] satelliteIds = {1001L, 1002L, 1003L, 1004L, 1005L};
        String[][] commandData = {
                {"CMD001", "姿态调整", "姿态控制", "{\"angle\": 15.5, \"axis\": \"yaw\"}"},
                {"CMD002", "轨道机动", "轨道控制", "{\"deltaV\": 50.0, \"direction\": \"prograde\"}"},
                {"CMD003", "载荷开启", "载荷控制", "{\"payloadId\": \"PAY001\", \"mode\": \"normal\"}"},
                {"CMD004", "载荷关闭", "载荷控制", "{\"payloadId\": \"PAY001\"}"},
                {"CMD005", "数据下传", "数据传输", "{\"dataType\": \"telemetry\", \"priority\": \"high\"}"},
                {"CMD006", "温度控制", "热控", "{\"targetTemp\": 25.0, \"zone\": \"payload\"}"},
                {"CMD007", "电池充电", "电源控制", "{\"chargingRate\": 0.5, \"targetSoc\": 90}"},
                {"CMD008", "太阳帆板展开", "结构控制", "{\"angle\": 90.0}"},
                {"CMD009", "对地定向", "姿态控制", "{\"target\": \"earth\", \"precision\": 0.1}"},
                {"CMD010", "系统复位", "系统控制", "{\"scope\": \"payload\", \"graceful\": true}"}
        };
        String[] statuses = {
                CommandStatusEnum.SUCCESS.getName(),
                CommandStatusEnum.SENT.getName(),
                CommandStatusEnum.PENDING.getName(),
                CommandStatusEnum.FAILED.getName(),
                CommandStatusEnum.SUCCESS.getName(),
                CommandStatusEnum.SENT.getName(),
                CommandStatusEnum.SUCCESS.getName(),
                CommandStatusEnum.PENDING.getName(),
                CommandStatusEnum.FAILED.getName(),
                CommandStatusEnum.SUCCESS.getName()
        };

        for (int i = 0; i < commandData.length; i++) {
            String[] cmd = commandData[i];
            String operatorId = operators[i % operators.length];
            Long satelliteId = satelliteIds[i % satelliteIds.length];
            String commandCode = cmd[0];
            String signature = SecureUtil.md5(operatorId + ":" + commandCode + ":" + operatorSignSecret);
            initCommandRecord(
                    satelliteId,
                    commandCode,
                    cmd[1],
                    cmd[2],
                    cmd[3],
                    operatorId,
                    "系统管理员" + (i + 1),
                    signature,
                    statuses[i],
                    i
            );
        }

        log.info("指令模拟数据初始化完成");
    }

    private void initCommandRecord(Long satelliteId, String commandCode, String commandName,
                                    String commandType, String commandParams, String operatorId,
                                    String sender, String signature, String status, int index) {
        LambdaQueryWrapper<CommandRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CommandRecord::getCommandCode, commandCode)
                .eq(CommandRecord::getSatelliteId, satelliteId);
        CommandRecord existing = commandRecordMapper.selectOne(wrapper);

        if (existing == null) {
            CommandRecord record = new CommandRecord();
            record.setSatelliteId(satelliteId);
            record.setCommandCode(commandCode);
            record.setCommandName(commandName);
            record.setCommandType(commandType);
            record.setCommandParams(commandParams);
            record.setSender(sender);
            record.setOperatorId(operatorId);
            record.setSignature(signature);
            record.setStatus(status);
            record.setRetryCount(0);
            record.setMaxRetry(3);

            LocalDateTime baseTime = LocalDateTime.now().minusDays(index);
            record.setCreateTime(baseTime);

            if (CommandStatusEnum.SENT.getName().equals(status)
                    || CommandStatusEnum.SUCCESS.getName().equals(status)
                    || CommandStatusEnum.FAILED.getName().equals(status)) {
                record.setSendTime(baseTime.plusMinutes(5));
            }
            if (CommandStatusEnum.SUCCESS.getName().equals(status)) {
                record.setExecuteTime(baseTime.plusMinutes(10));
                record.setFinishTime(baseTime.plusMinutes(15));
                record.setExecuteResult("指令执行成功，参数已生效");
            }
            if (CommandStatusEnum.FAILED.getName().equals(status)) {
                record.setExecuteTime(baseTime.plusMinutes(10));
                record.setFinishTime(baseTime.plusMinutes(12));
                record.setExecuteResult("指令执行失败");
                record.setFailReason("卫星应答超时，错误码: TIMEOUT-00" + (index + 1));
                record.setRetryCount(index % 3);
            }

            commandRecordMapper.insert(record);
            log.info("初始化指令数据: {} - {} - 卫星:{} - 状态:{}", commandCode, commandName, satelliteId, status);
        } else {
            log.debug("指令已存在: {} - 卫星:{}", commandCode, satelliteId);
        }
    }
}
