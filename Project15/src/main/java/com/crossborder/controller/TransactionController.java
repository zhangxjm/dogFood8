package com.crossborder.controller;

import com.crossborder.entity.TransactionRecord;
import com.crossborder.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transaction")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping("/list")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR', 'VIEWER', 'COMPLIANCE_OFFICER', 'RISK_ANALYST')")
    public ResponseEntity<List<TransactionRecord>> listTransactions(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(transactionService.listTransactions(status));
    }

    @GetMapping("/{transactionNo}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR', 'VIEWER', 'COMPLIANCE_OFFICER', 'RISK_ANALYST')")
    public ResponseEntity<TransactionRecord> getTransaction(@PathVariable String transactionNo) {
        return ResponseEntity.ok(transactionService.getTransaction(transactionNo));
    }

    @PostMapping("/{transactionNo}/rollback")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TransactionRecord> rollbackTransaction(
            @PathVariable String transactionNo,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String reason = body.getOrDefault("reason", "Administrative rollback");
        return ResponseEntity.ok(transactionService.rollbackTransaction(transactionNo, reason, auth.getName()));
    }

    @GetMapping("/rolled-back")
    @PreAuthorize("hasAnyRole('ADMIN', 'COMPLIANCE_OFFICER')")
    public ResponseEntity<List<TransactionRecord>> getRolledBackTransactions() {
        return ResponseEntity.ok(transactionService.getRolledBackTransactions());
    }
}
