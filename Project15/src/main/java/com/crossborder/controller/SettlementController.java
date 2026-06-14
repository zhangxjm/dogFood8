package com.crossborder.controller;

import com.crossborder.entity.SettlementRecord;
import com.crossborder.service.SettlementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/settlement")
@RequiredArgsConstructor
public class SettlementController {

    private final SettlementService settlementService;

    @GetMapping("/list")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR', 'VIEWER', 'COMPLIANCE_OFFICER', 'RISK_ANALYST')")
    public ResponseEntity<List<SettlementRecord>> listSettlements(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(settlementService.listSettlements(status));
    }

    @PostMapping("/process/{orderNo}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR')")
    public ResponseEntity<SettlementRecord> processSettlement(
            @PathVariable String orderNo, Authentication auth) {
        return ResponseEntity.ok(settlementService.processSettlement(orderNo, auth.getName()));
    }
}
