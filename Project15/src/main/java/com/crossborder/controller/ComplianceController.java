package com.crossborder.controller;

import com.crossborder.entity.ComplianceRule;
import com.crossborder.service.ComplianceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/compliance")
@RequiredArgsConstructor
public class ComplianceController {

    private final ComplianceService complianceService;

    @GetMapping("/rules")
    @PreAuthorize("hasAnyRole('ADMIN', 'COMPLIANCE_OFFICER')")
    public ResponseEntity<List<ComplianceRule>> listRules() {
        return ResponseEntity.ok(complianceService.listRules());
    }

    @GetMapping("/rules/enabled")
    @PreAuthorize("hasAnyRole('ADMIN', 'COMPLIANCE_OFFICER')")
    public ResponseEntity<List<ComplianceRule>> getEnabledRules() {
        return ResponseEntity.ok(complianceService.getEnabledRules());
    }

    @PutMapping("/rules/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ComplianceRule> updateRule(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        Boolean enabled = body.get("enabled");
        return ResponseEntity.ok(complianceService.updateRule(id, enabled != null ? enabled : true));
    }
}
