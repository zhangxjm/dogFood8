package com.scf.core.service;

import com.scf.common.util.JwtUtil;
import com.scf.core.entity.SysUser;
import com.scf.core.repository.SysUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private SysUserRepository sysUserRepository;

    public Map<String, Object> login(String username, String password) {
        Optional<SysUser> optional = sysUserRepository.findByUsername(username);
        if (!optional.isPresent()) {
            return null;
        }
        SysUser user = optional.get();
        if (!user.getPassword().equals(password)) {
            return null;
        }
        String token = JwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole());
        Map<String, Object> map = new HashMap<>();
        map.put("token", token);
        map.put("userId", user.getId());
        map.put("username", user.getUsername());
        map.put("realName", user.getRealName());
        map.put("role", user.getRole());
        map.put("enterpriseId", user.getEnterpriseId());
        return map;
    }

    public SysUser register(SysUser sysUser) {
        Optional<SysUser> existing = sysUserRepository.findByUsername(sysUser.getUsername());
        if (existing.isPresent()) {
            return null;
        }
        return sysUserRepository.save(sysUser);
    }
}
