package com.scf.distributor.repository;

import com.scf.distributor.entity.FundFlow;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FundFlowRepository extends JpaRepository<FundFlow, Long> {
    List<FundFlow> findByApplicationId(Long applicationId);
}
