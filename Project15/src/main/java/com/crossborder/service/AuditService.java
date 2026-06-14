package com.crossborder.service;

import com.crossborder.entity.AuditLog;
import com.crossborder.repository.AuditLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void log(String operator, String action, String resourceType, String resourceId, String detail) {
        AuditLog auditLog = new AuditLog();
        auditLog.setOperator(operator);
        auditLog.setAction(action);
        auditLog.setResourceType(resourceType);
        auditLog.setResourceId(resourceId);
        auditLog.setDetail(detail);
        auditLog.setResult("SUCCESS");

        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpServletRequest request = attrs.getRequest();
                auditLog.setIpAddress(request.getRemoteAddr());
                auditLog.setUserAgent(request.getHeader("User-Agent"));
            }
        } catch (Exception e) {
        }

        auditLogRepository.save(auditLog);
        log.info("Audit: {} - {} - {} - {}", operator, action, resourceType, resourceId);
    }

    public List<AuditLog> listAuditLogs(String operator, String action, String resourceType) {
        if (operator != null && !operator.isEmpty()) {
            return auditLogRepository.findByOperator(operator);
        }
        if (action != null && !action.isEmpty()) {
            return auditLogRepository.findByAction(action);
        }
        if (resourceType != null && !resourceType.isEmpty()) {
            return auditLogRepository.findByResourceType(resourceType);
        }
        return auditLogRepository.findAllOrderByCreatedAtDesc();
    }

    public List<AuditLog> getAuditLogsByTimeRange(LocalDateTime start, LocalDateTime end) {
        return auditLogRepository.findByCreatedAtBetween(start, end);
    }
}
