package com.oilfield.user.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.oilfield.common.entity.SysRole;
import com.oilfield.common.entity.SysUser;
import com.oilfield.common.utils.JwtUtils;
import com.oilfield.user.mapper.SysRoleMapper;
import com.oilfield.user.mapper.SysUserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class UserService {
    @Autowired
    private SysUserMapper sysUserMapper;
    @Autowired
    private SysRoleMapper sysRoleMapper;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public Map<String, Object> login(String username, String password) {
        QueryWrapper<SysUser> wrapper = new QueryWrapper<>();
        wrapper.eq("username", username);
        SysUser user = sysUserMapper.selectOne(wrapper);
        
        Map<String, Object> result = new HashMap<>();
        
        if (user == null) {
            result.put("success", false);
            result.put("message", "User not found");
            return result;
        }
        
        if (user.getStatus() == 0) {
            result.put("success", false);
            result.put("message", "User account is disabled");
            return result;
        }
        
        if (passwordEncoder.matches(password, user.getPassword())) {
            String token = JwtUtils.generateToken(user.getId(), user.getUsername());
            result.put("success", true);
            result.put("token", token);
            result.put("userId", user.getId());
            result.put("username", user.getUsername());
            result.put("realName", user.getRealName());
            result.put("roleId", user.getRoleId());
        } else {
            result.put("success", false);
            result.put("message", "Invalid password");
        }
        
        return result;
    }

    public Page<SysUser> getUserPage(String keyword, int page, int size) {
        Page<SysUser> pageParam = new Page<>(page, size);
        QueryWrapper<SysUser> wrapper = new QueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like("username", keyword)
                    .or().like("real_name", keyword)
                    .or().like("phone", keyword);
        }
        wrapper.orderByDesc("create_time");
        return sysUserMapper.selectPage(pageParam, wrapper);
    }

    public SysUser getUserById(Long id) {
        return sysUserMapper.selectById(id);
    }

    public boolean addUser(SysUser user) {
        QueryWrapper<SysUser> wrapper = new QueryWrapper<>();
        wrapper.eq("username", user.getUsername());
        if (sysUserMapper.selectCount(wrapper) > 0) {
            return false;
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setCreateTime(LocalDateTime.now());
        user.setUpdateTime(LocalDateTime.now());
        return sysUserMapper.insert(user) > 0;
    }

    public boolean updateUser(SysUser user) {
        user.setUpdateTime(LocalDateTime.now());
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        return sysUserMapper.updateById(user) > 0;
    }

    public boolean deleteUser(Long id) {
        return sysUserMapper.deleteById(id) > 0;
    }

    public Page<SysRole> getRolePage(int page, int size) {
        Page<SysRole> pageParam = new Page<>(page, size);
        return sysRoleMapper.selectPage(pageParam, null);
    }

    public SysRole getRoleById(Long id) {
        return sysRoleMapper.selectById(id);
    }

    public boolean addRole(SysRole role) {
        role.setCreateTime(LocalDateTime.now());
        role.setUpdateTime(LocalDateTime.now());
        return sysRoleMapper.insert(role) > 0;
    }

    public boolean updateRole(SysRole role) {
        role.setUpdateTime(LocalDateTime.now());
        return sysRoleMapper.updateById(role) > 0;
    }

    public boolean deleteRole(Long id) {
        return sysRoleMapper.deleteById(id) > 0;
    }
}
