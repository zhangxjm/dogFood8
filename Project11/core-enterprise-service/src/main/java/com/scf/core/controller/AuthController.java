package com.scf.core.controller;

import com.scf.common.model.Result;
import com.scf.core.entity.SysUser;
import com.scf.core.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody Map<String, String> params) {
        String username = params.get("username");
        String password = params.get("password");
        Map<String, Object> map = authService.login(username, password);
        if (map == null) {
            return Result.fail("用户名或密码错误");
        }
        return Result.ok(map);
    }

    @PostMapping("/register")
    public Result<SysUser> register(@RequestBody SysUser sysUser) {
        SysUser user = authService.register(sysUser);
        if (user == null) {
            return Result.fail("用户名已存在");
        }
        return Result.ok(user);
    }
}
