package com.crossborder.repository;

import com.crossborder.entity.PaymentOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, Long> {
    Optional<PaymentOrder> findByOrderNo(String orderNo);
    List<PaymentOrder> findByStatus(String status);
    List<PaymentOrder> findBySenderAccount(String senderAccount);
    List<PaymentOrder> findBySourceCurrencyAndTargetCurrency(String sourceCurrency, String targetCurrency);

    @Query("SELECT p FROM PaymentOrder p WHERE p.createdAt BETWEEN :start AND :end")
    List<PaymentOrder> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT COUNT(p) FROM PaymentOrder p WHERE p.senderAccount = :account AND p.createdAt >= :since")
    long countBySenderAccountSince(String account, LocalDateTime since);

    @Query("SELECT COALESCE(SUM(p.sourceAmount), 0) FROM PaymentOrder p WHERE p.senderAccount = :account AND p.createdAt >= :since AND p.status NOT IN ('ROLLED_BACK', 'CANCELLED')")
    double sumAmountBySenderAccountSince(String account, LocalDateTime since);

    @Query("SELECT p FROM PaymentOrder p WHERE p.riskScore >= :minScore ORDER BY p.riskScore DESC")
    List<PaymentOrder> findHighRiskPayments(Double minScore);

    long countByStatus(String status);
}
