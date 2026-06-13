package com.scf.core.controller;

import com.scf.common.model.Result;
import com.scf.core.entity.SysUser;
import com.scf.core.repository.SysUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/user")
public class SysUserController {

    @Autowired
    private SysUserRepository sysUserRepository;

    @GetMapping("/list")
    public Result<List<SysUser>> findAll() {
        List<SysUser> list = sysUserRepository.findAll();
        list.forEach(u -> u.setPassword(null));
        return Result.ok(list);
    }

    @GetMapping("/{id}")
    public Result<SysUser> findById(@PathVariable Long id) {
        SysUser u = sysUserRepository.findById(id).orElse(null);
        if (u != null) u.setPassword(null);
        return Result.ok(u);
    }

    @PostMapping("/save")
    public Result<SysUser> save(@RequestBody SysUser user) {
        return Result.ok(sysUserRepository.save(user));
    }
}
