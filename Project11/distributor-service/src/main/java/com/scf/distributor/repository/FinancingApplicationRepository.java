package com.scf.distributor.repository;

import com.scf.distributor.entity.FinancingApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FinancingApplicationRepository extends JpaRepository<FinancingApplication, Long> {
    List<FinancingApplication> findByDistributorId(Long distributorId);
}
