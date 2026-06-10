package com.community.health.repository;

import com.community.health.entity.VitalSigns;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface VitalSignsRepository extends JpaRepository<VitalSigns, Long> {

    Page<VitalSigns> findByPatientIdOrderByRecordDateDesc(Long patientId, Pageable pageable);

    List<VitalSigns> findByPatientIdOrderByRecordDateDesc(Long patientId);

    @Query("SELECT v FROM VitalSigns v WHERE v.patientId = :patientId " +
           "AND v.recordDate BETWEEN :startDate AND :endDate ORDER BY v.recordDate ASC")
    List<VitalSigns> findByPatientIdAndDateRange(@Param("patientId") Long patientId,
                                                  @Param("startDate") LocalDate startDate,
                                                  @Param("endDate") LocalDate endDate);

    VitalSigns findTopByPatientIdOrderByRecordDateDesc(Long patientId);
}
