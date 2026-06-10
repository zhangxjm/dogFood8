package com.satellite.monitor.command.service.impl;

import cn.hutool.core.util.StrUtil;
import cn.hutool.crypto.SecureUtil;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.satellite.monitor.command.dto.CommandAckDTO;
import com.satellite.monitor.command.dto.CommandQueryDTO;
import com.satellite.monitor.command.dto.CommandSendDTO;
import com.satellite.monitor.command.entity.CommandRecord;
import com.satellite.monitor.command.mapper.CommandRecordMapper;
import com.satellite.monitor.command.producer.CommandMqProducer;
import com.satellite.monitor.command.service.CommandService;
import com.satellite.monitor.common.enums.CommandStatusEnum;
import com.satellite.monitor.common.exception.BusinessException;
import io.seata.spring.annotation.GlobalTransactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class CommandServiceImpl extends ServiceImpl<CommandRecordMapper, CommandRecord> implements CommandService {

    @Autowired
    private CommandMqProducer commandMqProducer;

    @Value("${command.max-retry:3}")
    private Integer maxRetry;

    @Value("${command.operator-sign-secret:SatelliteMonitorOperatorSecret2024}")
    private String operatorSignSecret;

    @Override
    @GlobalTransactional(name = "send-command", rollbackFor = Exception.class)
    public Map<String, Object> sendCommand(CommandSendDTO sendDTO) {
        log.info("开始下发指令, 卫星ID: {}, 指令编码: {}", sendDTO.getSatelliteId(), sendDTO.getCommandCode());

        validateOperator(sendDTO.getOperatorId(), sendDTO.getSignature(), sendDTO.getCommandCode());

        CommandRecord record = new CommandRecord();
        record.setSatelliteId(sendDTO.getSatelliteId());
        record.setCommandCode(sendDTO.getCommandCode());
        record.setCommandName(sendDTO.getCommandName());
        record.setCommandType(sendDTO.getCommandType());
        record.setCommandParams(sendDTO.getCommandParams());
        record.setSender(sendDTO.getSender() != null ? sendDTO.getSender() : sendDTO.getOperatorId());
        record.setOperatorId(sendDTO.getOperatorId());
        record.setSignature(sendDTO.getSignature());
        record.setStatus(CommandStatusEnum.PENDING.getName());
        record.setRetryCount(0);
        record.setMaxRetry(maxRetry);
        record.setCreateTime(LocalDateTime.now());
        this.save(record);
        log.info("指令记录已保存, 指令ID: {}", record.getId());

        boolean sendSuccess = commandMqProducer.sendCommand(record);
        if (sendSuccess) {
            record.setStatus(CommandStatusEnum.SENT.getName());
            record.setSendTime(LocalDateTime.now());
            this.updateById(record);
            log.info("指令发送成功, 指令ID: {}", record.getId());
        } else {
            record.setStatus(CommandStatusEnum.FAILED.getName());
            record.setFailReason("MQ发送失败");
            this.updateById(record);
            log.error("指令发送失败, 指令ID: {}", record.getId());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("commandId", record.getId());
        result.put("status", record.getStatus());
        result.put("sendSuccess", sendSuccess);
        result.put("createTime", record.getCreateTime());
        return result;
    }

    @Override
    public IPage<CommandRecord> queryCommandList(CommandQueryDTO queryDTO) {
        log.info("查询指令列表, 卫星ID: {}, 状态: {}", queryDTO.getSatelliteId(), queryDTO.getStatus());
        Page<CommandRecord> page = new Page<>(queryDTO.getPageNum(), queryDTO.getPageSize());
        return this.baseMapper.selectCommandList(page, queryDTO);
    }

    @Override
    public CommandRecord getCommandById(Long id) {
        return this.getById(id);
    }

    @Override
    @GlobalTransactional(name = "process-command-ack", rollbackFor = Exception.class)
    public boolean processCommandAck(CommandAckDTO ackDTO) {
        if (ackDTO == null || ackDTO.getCommandId() == null) {
            log.warn("指令回执参数无效");
            return false;
        }

        CommandRecord record = this.getById(ackDTO.getCommandId());
        if (record == null) {
            log.warn("指令不存在, 指令ID: {}", ackDTO.getCommandId());
            return false;
        }

        record.setStatus(ackDTO.getStatus());
        record.setExecuteResult(ackDTO.getExecuteResult());
        record.setFailReason(ackDTO.getFailReason());
        if (ackDTO.getExecuteTime() != null) {
            record.setExecuteTime(ackDTO.getExecuteTime());
        }
        if (ackDTO.getFinishTime() != null) {
            record.setFinishTime(ackDTO.getFinishTime());
        } else if (CommandStatusEnum.SUCCESS.getName().equals(ackDTO.getStatus())
                || CommandStatusEnum.FAILED.getName().equals(ackDTO.getStatus())) {
            record.setFinishTime(LocalDateTime.now());
        }

        return this.updateById(record);
    }

    @Override
    @GlobalTransactional(name = "retry-command", rollbackFor = Exception.class)
    public boolean retryCommand(Long id) {
        CommandRecord record = this.getById(id);
        if (record == null) {
            throw new BusinessException("指令不存在");
        }

        if (record.getRetryCount() >= record.getMaxRetry()) {
            throw new BusinessException("指令已达到最大重试次数");
        }

        record.setRetryCount(record.getRetryCount() + 1);
        record.setStatus(CommandStatusEnum.PENDING.getName());
        record.setFailReason(null);
        this.updateById(record);

        boolean sendSuccess = commandMqProducer.sendCommand(record);
        if (sendSuccess) {
            record.setStatus(CommandStatusEnum.SENT.getName());
            record.setSendTime(LocalDateTime.now());
            this.updateById(record);
            log.info("指令重发成功, 指令ID: {}, 当前重试次数: {}", record.getId(), record.getRetryCount());
        } else {
            record.setStatus(CommandStatusEnum.FAILED.getName());
            record.setFailReason("第" + record.getRetryCount() + "次重试-MQ发送失败");
            this.updateById(record);
            log.error("指令重发失败, 指令ID: {}, 当前重试次数: {}", record.getId(), record.getRetryCount());
        }

        return sendSuccess;
    }

    @Override
    @Scheduled(fixedDelay = 60000, initialDelay = 30000)
    public void retryFailedCommands() {
        log.info("开始扫描需要重试的失败指令");
        try {
            List<CommandRecord> pendingCommands = this.baseMapper.selectPendingRetryCommands();
            log.info("扫描到需要重试的指令数量: {}", pendingCommands.size());
            for (CommandRecord record : pendingCommands) {
                try {
                    retryCommand(record.getId());
                } catch (Exception e) {
                    log.error("自动重试指令异常, 指令ID: {}", record.getId(), e);
                }
            }
        } catch (Exception e) {
            log.error("扫描重试指令异常", e);
        }
    }

    private void validateOperator(String operatorId, String signature, String commandCode) {
        if (StrUtil.isBlank(operatorId)) {
            throw new BusinessException("操作员ID不能为空");
        }
        if (StrUtil.isBlank(signature)) {
            throw new BusinessException("签名不能为空");
        }

        String expectedSign = SecureUtil.md5(operatorId + ":" + commandCode + ":" + operatorSignSecret);
        if (!expectedSign.equalsIgnoreCase(signature)) {
            log.warn("操作员签名验证失败, operatorId: {}, expectedSign: {}, actualSign: {}", operatorId, expectedSign, signature);
            throw new BusinessException("操作员签名验证失败");
        }
        log.info("操作员签名验证通过, operatorId: {}", operatorId);
    }
}
