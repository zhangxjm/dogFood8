package com.scf.asset.repository;

import com.scf.asset.entity.AssetRight;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssetRightRepository extends JpaRepository<AssetRight, Long> {

    List<AssetRight> findByEnterpriseId(Long enterpriseId);

    List<AssetRight> findByStatus(String status);
}
