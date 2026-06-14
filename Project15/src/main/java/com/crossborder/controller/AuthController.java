package com.crossborder.controller;

import com.crossborder.dto.*;
import com.crossborder.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/info")
    public ResponseEntity<?> getAuthInfo() {
        return ResponseEntity.ok(Map.of(
            "issuer", "http://localhost:8180/realms/crossborder-payment",
            "clientId", "crossborder-app",
            "grantTypes", new String[]{"authorization_code", "password"}
        ));
    }
}
