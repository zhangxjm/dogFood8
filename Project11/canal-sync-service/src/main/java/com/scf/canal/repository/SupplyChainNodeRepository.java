package com.scf.canal.repository;

import com.scf.canal.entity.SupplyChainNode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupplyChainNodeRepository extends JpaRepository<SupplyChainNode, Long> {

    List<SupplyChainNode> findByNodeType(String nodeType);

    List<SupplyChainNode> findByStatus(String status);
}
