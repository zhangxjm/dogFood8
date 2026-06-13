package com.scf.canal.controller;

import com.scf.canal.entity.SupplyChainNode;
import com.scf.canal.service.SupplyChainNodeService;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/supply-chain")
public class SupplyChainNodeController {

    @Autowired
    private SupplyChainNodeService supplyChainNodeService;

    @PostMapping("/node")
    public Result<SupplyChainNode> addNode(@RequestBody SupplyChainNode node) {
        return Result.ok(supplyChainNodeService.addNode(node));
    }

    @PutMapping("/node/{id}/status")
    public Result<SupplyChainNode> updateNodeStatus(@PathVariable Long id, @RequestBody Map<String, String> params) {
        String status = params.get("status");
        SupplyChainNode updated = supplyChainNodeService.updateNodeStatus(id, status);
        if (updated != null) {
            return Result.ok(updated);
        }
        return Result.fail("节点不存在");
    }

    @GetMapping("/full")
    public Result<List<SupplyChainNode>> getFullChain() {
        return Result.ok(supplyChainNodeService.getFullChain());
    }

    @GetMapping("/type/{nodeType}")
    public Result<List<SupplyChainNode>> getNodesByType(@PathVariable String nodeType) {
        return Result.ok(supplyChainNodeService.getNodesByType(nodeType));
    }

    @GetMapping("/tree")
    public Result<List<Map<String, Object>>> getChainTree() {
        List<SupplyChainNode> nodes = supplyChainNodeService.getFullChain();
        java.util.List<Map<String, Object>> tree = new java.util.ArrayList<>();
        Map<String, Object> root = new java.util.LinkedHashMap<>();
        root.put("label", "供应链总节点");
        root.put("type", "");
        java.util.List<Map<String, Object>> children = new java.util.ArrayList<>();

        Map<String, List<SupplyChainNode>> grouped = new java.util.HashMap<>();
        for (SupplyChainNode n : nodes) {
            String key = n.getNodeType() != null ? n.getNodeType() : "其他";
            grouped.computeIfAbsent(key, k -> new java.util.ArrayList<>()).add(n);
        }
        for (Map.Entry<String, List<SupplyChainNode>> entry : grouped.entrySet()) {
            Map<String, Object> group = new java.util.LinkedHashMap<>();
            group.put("label", entry.getKey());
            group.put("type", entry.getKey());
            java.util.List<Map<String, Object>> subChildren = new java.util.ArrayList<>();
            for (SupplyChainNode n : entry.getValue()) {
                Map<String, Object> child = new java.util.LinkedHashMap<>();
                child.put("label", n.getNodeName() != null ? n.getNodeName() : ("节点-" + n.getId()));
                child.put("type", entry.getKey());
                child.put("id", n.getId());
                child.put("children", new java.util.ArrayList<>());
                subChildren.add(child);
            }
            group.put("children", subChildren);
            children.add(group);
        }
        root.put("children", children);
        tree.add(root);
        return Result.ok(tree);
    }
}
