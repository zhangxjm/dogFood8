package com.power.dispatch.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.power.dispatch.entity.ControlCommand;
import com.power.dispatch.entity.Substation;
import com.power.dispatch.mapper.ControlCommandMapper;
import com.power.dispatch.mapper.SubstationMapper;
import com.power.dispatch.utils.BlockchainUtil;
import cn.hutool.crypto.SecureUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ControlCommandService {

    @Autowired
    private ControlCommandMapper controlCommandMapper;

    @Autowired
    private SubstationMapper substationMapper;

    @Autowired
    private BlockchainUtil blockchainUtil;

    @Transactional(rollbackFor = Exception.class)
    public ControlCommand createCommand(ControlCommand command, Long userId, String userName) {
        String commandNo = "CMD" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
                + String.format("%04d", (int)(Math.random() * 10000));
        command.setCommandNo(commandNo);
        command.setIssuerId(userId);
        command.setIssuerName(userName);
        command.setIssueTime(LocalDateTime.now());
        command.setApproveStatus(0);
        command.setExecuteStatus(0);

        String lastHash = getLastCommandHash();
        command.setPreviousHash(lastHash);

        controlCommandMapper.insert(command);

        String hash = blockchainUtil.calculateBlockHash(
                command.getId(),
                command.getCommandNo(),
                command.getCommandContent(),
                command.getIssuerId(),
                command.getIssueTime(),
                lastHash
        );
        command.setCommandHash(hash);
        controlCommandMapper.updateById(command);

        return command;
    }

    private String getLastCommandHash() {
        LambdaQueryWrapper<ControlCommand> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(ControlCommand::getId).last("LIMIT 1");
        ControlCommand last = controlCommandMapper.selectOne(wrapper);
        return last != null ? last.getCommandHash() : "GENESIS_BLOCK";
    }

    @Transactional(rollbackFor = Exception.class)
    public ControlCommand approveCommand(Long id, Long approverId, String approverName,
                                         Integer approveStatus, String approveRemark) {
        ControlCommand command = controlCommandMapper.selectById(id);
        if (command == null) {
            throw new RuntimeException("指令不存在");
        }
        if (command.getApproveStatus() != 0) {
            throw new RuntimeException("该指令已审核");
        }

        command.setApproverId(approverId);
        command.setApproverName(approverName);
        command.setApproveTime(LocalDateTime.now());
        command.setApproveStatus(approveStatus);
        command.setApproveRemark(approveRemark);

        controlCommandMapper.updateById(command);
        return command;
    }

    @Transactional(rollbackFor = Exception.class)
    public ControlCommand executeCommand(Long id, Long executorId, String executorName) {
        ControlCommand command = controlCommandMapper.selectById(id);
        if (command == null) {
            throw new RuntimeException("指令不存在");
        }
        if (command.getApproveStatus() != 1) {
            throw new RuntimeException("指令未审核通过");
        }
        if (command.getExecuteStatus() != 0) {
            throw new RuntimeException("该指令已执行");
        }

        command.setExecutorId(executorId);
        command.setExecutorName(executorName);
        command.setExecuteTime(LocalDateTime.now());
        command.setExecuteStatus(1);

        if ("SUBSTATION".equals(command.getTargetType())) {
            Substation substation = substationMapper.selectById(command.getTargetId());
            if (substation != null) {
                if ("SWITCH_ON".equals(command.getOperationType())) {
                    substation.setSwitchStatus(1);
                    substation.setControlStatus(1);
                } else if ("SWITCH_OFF".equals(command.getOperationType())) {
                    substation.setSwitchStatus(0);
                    substation.setControlStatus(0);
                } else if ("VOLTAGE_ADJUST".equals(command.getOperationType())) {
                    substation.setControlStatus(2);
                } else if ("LOAD_TRANSFER".equals(command.getOperationType())) {
                    substation.setControlStatus(3);
                }
                substationMapper.updateById(substation);
            }
        }

        command.setExecuteResult("指令执行成功，操作已生效");
        controlCommandMapper.updateById(command);
        return command;
    }

    @Transactional(rollbackFor = Exception.class)
    public ControlCommand isolateAbnormal(Long abnormalId, String targetType, Long targetId,
                                          String targetCode, String targetName,
                                          String reason, Long userId, String userName) {
        ControlCommand command = new ControlCommand();
        command.setCommandType("ISOLATION");
        command.setTargetType(targetType);
        command.setTargetId(targetId);
        command.setTargetCode(targetCode);
        command.setTargetName(targetName);
        command.setOperationType("ISOLATE");
        command.setCommandContent("异常用电隔离：" + reason);
        command.setIsIsolation(1);
        command.setIsolationReason(reason);
        command.setApproveStatus(1);
        command.setApproveRemark("应急隔离，自动审批通过");
        command.setApproverId(userId);
        command.setApproverName(userName);
        command.setApproveTime(LocalDateTime.now());

        ControlCommand created = createCommand(command, userId, userName);
        return executeCommand(created.getId(), userId, userName);
    }

    public IPage<ControlCommand> page(Integer page, Integer size, String commandType, Integer executeStatus) {
        LambdaQueryWrapper<ControlCommand> wrapper = new LambdaQueryWrapper<>();
        if (commandType != null && !commandType.isEmpty()) {
            wrapper.eq(ControlCommand::getCommandType, commandType);
        }
        if (executeStatus != null) {
            wrapper.eq(ControlCommand::getExecuteStatus, executeStatus);
        }
        wrapper.orderByDesc(ControlCommand::getCreateTime);
        return controlCommandMapper.selectPage(new Page<>(page, size), wrapper);
    }

    public boolean verifyChainIntegrity() {
        List<ControlCommand> commands = controlCommandMapper.selectList(
                new LambdaQueryWrapper<ControlCommand>().orderByAsc(ControlCommand::getId));

        String prevHash = "GENESIS_BLOCK";
        for (ControlCommand cmd : commands) {
            if (!cmd.getPreviousHash().equals(prevHash)) {
                return false;
            }
            boolean hashValid = blockchainUtil.verifyBlockHash(
                    cmd.getId(),
                    cmd.getCommandNo(),
                    cmd.getCommandContent(),
                    cmd.getIssuerId(),
                    cmd.getIssueTime(),
                    cmd.getPreviousHash(),
                    cmd.getCommandHash()
            );
            if (!hashValid) {
                return false;
            }
            prevHash = cmd.getCommandHash();
        }
        return true;
    }

    public ControlCommand getById(Long id) {
        return controlCommandMapper.selectById(id);
    }

    public Map<String, Object> getChainInfo(Long id) {
        ControlCommand cmd = controlCommandMapper.selectById(id);
        if (cmd == null) {
            throw new RuntimeException("指令不存在");
        }
        Map<String, Object> map = new HashMap<>();
        map.put("commandNo", cmd.getCommandNo());
        map.put("previousHash", cmd.getPreviousHash());
        map.put("currentHash", cmd.getCommandHash());
        map.put("merkleRoot", SecureUtil.sha256(cmd.getCommandNo() + cmd.getCommandContent() + cmd.getCreateTime()));
        map.put("blockHeight", cmd.getId());
        map.put("chainTime", cmd.getCreateTime());
        return map;
    }
}
