package com.scf.canal.controller;

import com.scf.canal.entity.SupplyChainNode;
import com.scf.canal.service.SupplyChainNodeService;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/chain")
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
}
