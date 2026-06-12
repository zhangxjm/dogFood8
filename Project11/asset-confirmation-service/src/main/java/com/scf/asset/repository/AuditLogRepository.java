package com.scf.asset.repository;

import com.scf.asset.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findByOperationModuleOrderByCreateTimeDesc(String operationModule);
}
