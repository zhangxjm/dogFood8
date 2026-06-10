package com.power.dispatch.controller;

import com.power.dispatch.common.Result;
import com.power.dispatch.entity.SysUser;
import com.power.dispatch.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody Map<String, String> params) {
        try {
            String username = params.get("username");
            String password = params.get("password");
            return Result.success(authService.login(username, password));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/register")
    public Result<Boolean> register(@RequestBody SysUser user) {
        try {
            return Result.success(authService.register(user));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
