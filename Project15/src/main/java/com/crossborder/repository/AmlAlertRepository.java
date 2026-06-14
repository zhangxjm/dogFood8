package com.crossborder.repository;

import com.crossborder.entity.AmlAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AmlAlertRepository extends JpaRepository<AmlAlert, Long> {
    Optional<AmlAlert> findByAlertNo(String alertNo);
    List<AmlAlert> findByStatus(String status);
    List<AmlAlert> findByTransactionNo(String transactionNo);

    @Query("SELECT a FROM AmlAlert a WHERE a.riskScore >= :minScore ORDER BY a.riskScore DESC")
    List<AmlAlert> findHighRiskAlerts(Double minScore);

    long countByStatus(String status);
}
