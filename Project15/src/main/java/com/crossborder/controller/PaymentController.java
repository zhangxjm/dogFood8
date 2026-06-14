package com.crossborder.controller;

import com.crossborder.dto.PaymentRequest;
import com.crossborder.entity.PaymentOrder;
import com.crossborder.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR')")
    public ResponseEntity<PaymentOrder> createPayment(@Valid @RequestBody PaymentRequest request, Authentication auth) {
        PaymentOrder order = paymentService.createPayment(request, auth.getName());
        return ResponseEntity.ok(order);
    }

    @GetMapping("/list")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR', 'VIEWER', 'COMPLIANCE_OFFICER', 'RISK_ANALYST')")
    public ResponseEntity<List<PaymentOrder>> listPayments(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String currency) {
        return ResponseEntity.ok(paymentService.listPayments(status, currency));
    }

    @GetMapping("/{orderNo}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR', 'VIEWER', 'COMPLIANCE_OFFICER', 'RISK_ANALYST')")
    public ResponseEntity<PaymentOrder> getPayment(@PathVariable String orderNo) {
        return ResponseEntity.ok(paymentService.getPayment(orderNo));
    }

    @PostMapping("/{orderNo}/complete")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaymentOrder> completePayment(@PathVariable String orderNo, Authentication auth) {
        return ResponseEntity.ok(paymentService.completePayment(orderNo, auth.getName()));
    }

    @PostMapping("/{orderNo}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR')")
    public ResponseEntity<PaymentOrder> cancelPayment(@PathVariable String orderNo, Authentication auth) {
        return ResponseEntity.ok(paymentService.cancelPayment(orderNo, auth.getName()));
    }

    @GetMapping("/{orderNo}/decrypt")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> decryptPayload(@PathVariable String orderNo) {
        String payload = paymentService.decryptPayload(orderNo);
        return ResponseEntity.ok(Map.of("orderNo", orderNo, "payload", payload != null ? payload : "NO_ENCRYPTED_DATA"));
    }

    @GetMapping("/high-risk")
    @PreAuthorize("hasAnyRole('ADMIN', 'COMPLIANCE_OFFICER', 'RISK_ANALYST')")
    public ResponseEntity<List<PaymentOrder>> getHighRiskPayments(
            @RequestParam(defaultValue = "0.6") Double minScore) {
        return ResponseEntity.ok(paymentService.getHighRiskPayments(minScore));
    }
}
