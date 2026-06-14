package com.crossborder.repository;

import com.crossborder.entity.TransactionRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRecordRepository extends JpaRepository<TransactionRecord, Long> {
    Optional<TransactionRecord> findByTransactionNo(String transactionNo);
    List<TransactionRecord> findByOrderNo(String orderNo);
    List<TransactionRecord> findByStatus(String status);

    @Query("SELECT t FROM TransactionRecord t WHERE t.createdAt BETWEEN :start AND :end")
    List<TransactionRecord> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT COUNT(t) FROM TransactionRecord t WHERE t.counterpartyCountry = :country AND t.createdAt >= :since")
    long countByCountrySince(String country, LocalDateTime since);

    List<TransactionRecord> findByIsRolledBackTrue();
}
