package com.oilfield.user.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.oilfield.common.entity.SysRole;
import com.oilfield.common.entity.SysUser;
import com.oilfield.common.result.Result;
import com.oilfield.user.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserController {
    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestParam String username, @RequestParam String password) {
        Map<String, Object> result = userService.login(username, password);
        boolean success = (Boolean) result.get("success");
        if (success) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }

    @GetMapping("/page")
    public Result<Page<SysUser>> getUserPage(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(userService.getUserPage(keyword, page, size));
    }

    @GetMapping("/{id}")
    public Result<SysUser> getUserById(@PathVariable Long id) {
        return Result.success(userService.getUserById(id));
    }

    @PostMapping("/add")
    public Result<String> addUser(@RequestBody SysUser user) {
        boolean success = userService.addUser(user);
        return success ? Result.success("User added successfully") : Result.error("Username already exists");
    }

    @PostMapping("/update")
    public Result<String> updateUser(@RequestBody SysUser user) {
        boolean success = userService.updateUser(user);
        return success ? Result.success("User updated successfully") : Result.error("Failed to update user");
    }

    @DeleteMapping("/{id}")
    public Result<String> deleteUser(@PathVariable Long id) {
        boolean success = userService.deleteUser(id);
        return success ? Result.success("User deleted successfully") : Result.error("Failed to delete user");
    }

    @GetMapping("/role/page")
    public Result<Page<SysRole>> getRolePage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(userService.getRolePage(page, size));
    }

    @GetMapping("/role/{id}")
    public Result<SysRole> getRoleById(@PathVariable Long id) {
        return Result.success(userService.getRoleById(id));
    }

    @PostMapping("/role/add")
    public Result<String> addRole(@RequestBody SysRole role) {
        boolean success = userService.addRole(role);
        return success ? Result.success("Role added successfully") : Result.error("Failed to add role");
    }

    @PostMapping("/role/update")
    public Result<String> updateRole(@RequestBody SysRole role) {
        boolean success = userService.updateRole(role);
        return success ? Result.success("Role updated successfully") : Result.error("Failed to update role");
    }

    @DeleteMapping("/role/{id}")
    public Result<String> deleteRole(@PathVariable Long id) {
        boolean success = userService.deleteRole(id);
        return success ? Result.success("Role deleted successfully") : Result.error("Failed to delete role");
    }
}
