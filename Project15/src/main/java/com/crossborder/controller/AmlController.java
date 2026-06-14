package com.crossborder.controller;

import com.crossborder.entity.AmlAlert;
import com.crossborder.service.AmlDetectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/aml")
@RequiredArgsConstructor
public class AmlController {

    private final AmlDetectionService amlDetectionService;

    @GetMapping("/alerts")
    @PreAuthorize("hasAnyRole('ADMIN', 'COMPLIANCE_OFFICER', 'RISK_ANALYST')")
    public ResponseEntity<List<AmlAlert>> listAlerts(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(amlDetectionService.listAlerts(status));
    }

    @GetMapping("/alerts/high-risk")
    @PreAuthorize("hasAnyRole('ADMIN', 'COMPLIANCE_OFFICER', 'RISK_ANALYST')")
    public ResponseEntity<List<AmlAlert>> getHighRiskAlerts(
            @RequestParam(defaultValue = "0.7") Double minScore) {
        return ResponseEntity.ok(amlDetectionService.getHighRiskAlerts(minScore));
    }

    @PostMapping("/alerts/{alertNo}/resolve")
    @PreAuthorize("hasAnyRole('ADMIN', 'COMPLIANCE_OFFICER')")
    public ResponseEntity<AmlAlert> resolveAlert(
            @PathVariable String alertNo,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String resolution = body.getOrDefault("resolution", "Resolved by " + auth.getName());
        return ResponseEntity.ok(amlDetectionService.resolveAlert(alertNo, resolution, auth.getName()));
    }
}
