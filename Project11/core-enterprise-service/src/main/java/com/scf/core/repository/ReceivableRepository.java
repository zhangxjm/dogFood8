package com.scf.core.repository;

import com.scf.core.entity.Receivable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReceivableRepository extends JpaRepository<Receivable, Long> {

    List<Receivable> findByEnterpriseId(Long enterpriseId);
}
