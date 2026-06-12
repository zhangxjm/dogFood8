package com.scf.canal.service;

import com.scf.canal.entity.SupplyChainNode;
import com.scf.canal.repository.SupplyChainNodeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupplyChainNodeService {

    @Autowired
    private SupplyChainNodeRepository supplyChainNodeRepository;

    public SupplyChainNode addNode(SupplyChainNode node) {
        return supplyChainNodeRepository.save(node);
    }

    public SupplyChainNode updateNodeStatus(Long id, String status) {
        SupplyChainNode node = supplyChainNodeRepository.findById(id).orElse(null);
        if (node != null) {
            node.setStatus(status);
            return supplyChainNodeRepository.save(node);
        }
        return null;
    }

    public List<SupplyChainNode> getFullChain() {
        return supplyChainNodeRepository.findAll();
    }

    public List<SupplyChainNode> getNodesByType(String nodeType) {
        return supplyChainNodeRepository.findByNodeType(nodeType);
    }
}
