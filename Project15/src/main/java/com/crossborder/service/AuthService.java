package com.crossborder.service;

import com.crossborder.dto.AuthRequest;
import com.crossborder.dto.AuthResponse;
import com.crossborder.entity.UserProfile;
import com.crossborder.repository.UserProfileRepository;
import com.crossborder.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtUtil jwtUtil;
    private final AuditService auditService;
    private final UserProfileRepository userProfileRepository;

    @Value("${jwt.expiration}")
    private long expiration;

    private static final Map<String, String[]> USER_CREDENTIALS = Map.of(
        "admin", new String[]{"admin", "ADMIN"},
        "compliance", new String[]{"admin", "COMPLIANCE_OFFICER"},
        "risk_analyst", new String[]{"admin", "RISK_ANALYST"},
        "operator1", new String[]{"admin", "OPERATOR"},
        "viewer1", new String[]{"admin", "VIEWER"}
    );

    public AuthResponse login(AuthRequest request) {
        String[] creds = USER_CREDENTIALS.get(request.getUsername());
        if (creds == null || !creds[0].equals(request.getPassword())) {
            auditService.log(request.getUsername(), "LOGIN_FAILED", "Auth", null, "Login failed for user: " + request.getUsername());
            throw new RuntimeException("Invalid credentials");
        }

        String role = creds[1];
        List<String> roles = List.of(role);
        String token = jwtUtil.generateToken(request.getUsername(), roles);

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUsername(request.getUsername());
        response.setRoles(roles);
        response.setExpiresIn(expiration / 1000);

        userProfileRepository.findByUsername(request.getUsername()).ifPresent(profile -> {
            profile.setLastLogin(java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            userProfileRepository.save(profile);
        });

        auditService.log(request.getUsername(), "LOGIN", "Auth", null, "User logged in: " + request.getUsername());
        return response;
    }
}
