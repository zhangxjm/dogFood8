package com.scf.asset.service;

import com.scf.asset.entity.AuditLog;
import com.scf.asset.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditLogService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    public void log(String operationType, String operationModule, Long operatorId, String operatorName, Long targetId, String detail) {
        AuditLog auditLog = new AuditLog();
        auditLog.setOperationType(operationType);
        auditLog.setOperationModule(operationModule);
        auditLog.setOperatorId(operatorId);
        auditLog.setOperatorName(operatorName);
        auditLog.setTargetId(targetId);
        auditLog.setDetail(detail);
        auditLogRepository.save(auditLog);
    }

    public List<AuditLog> findByModule(String operationModule) {
        return auditLogRepository.findByOperationModuleOrderByCreateTimeDesc(operationModule);
    }

    public List<AuditLog> findAll() {
        return auditLogRepository.findAll();
    }
}
