package com.scf.core.repository;

import com.scf.core.entity.Enterprise;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnterpriseRepository extends JpaRepository<Enterprise, Long> {
    List<Enterprise> findByEnterpriseNameContaining(String enterpriseName);

    List<Enterprise> findByStatusNot(String status);

    List<Enterprise> findByEnterpriseNameContainingAndStatusNot(String enterpriseName, String status);
}
