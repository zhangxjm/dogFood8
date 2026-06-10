package com.community.health.repository;

import com.community.health.entity.MedicationRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MedicationRecordRepository extends JpaRepository<MedicationRecord, Long> {

    Page<MedicationRecord> findByPatientId(Long patientId, Pageable pageable);

    List<MedicationRecord> findByPatientIdOrderByCreateTimeDesc(Long patientId);

    List<MedicationRecord> findByPatientIdAndStatus(Long patientId, String status);

    @Query("SELECT m FROM MedicationRecord m WHERE m.patientId = :patientId " +
           "AND m.startDate <= :date AND (m.endDate IS NULL OR m.endDate >= :date)")
    List<MedicationRecord> findActiveMedications(@Param("patientId") Long patientId,
                                                  @Param("date") LocalDate date);
}
