package com.scf.core.controller;

import com.scf.common.model.Result;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/permission")
public class PermissionController {

    @GetMapping("/tree")
    public Result<List<Map<String, Object>>> getPermissionTree() {
        List<Map<String, Object>> tree = new ArrayList<>();
        tree.add(createNode("dashboard", "控制台", "el-icon-data-analysis"));
        tree.add(createNode("enterprise", "企业管理", "el-icon-office-building"));
        tree.add(createNode("receivable", "应收账款", "el-icon-money"));
        tree.add(createNode("order", "订单管理", "el-icon-document"));
        tree.add(createNode("financing", "融资管理", "el-icon-bank"));
        tree.add(createNode("logistics", "物流追踪", "el-icon-truck"));
        tree.add(createNode("risk", "风控中心", "el-icon-warning"));
        tree.add(createNode("asset", "资产确权", "el-icon-postcard"));
        tree.add(createNode("fund-flow", "资金流向", "el-icon-sort"));
        tree.add(createNode("monitor", "数据监控", "el-icon-monitor"));
        tree.add(createNode("audit", "系统日志", "el-icon-notebook-2"));
        return Result.ok(tree);
    }

    private Map<String, Object> createNode(String name, String label, String icon) {
        Map<String, Object> node = new LinkedHashMap<>();
        node.put("name", name);
        node.put("label", label);
        node.put("icon", icon);
        node.put("path", "/" + name);
        node.put("children", new ArrayList<>());
        return node;
    }
}
