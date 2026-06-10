package com.community.health.repository;

import com.community.health.entity.FollowUpRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FollowUpRecordRepository extends JpaRepository<FollowUpRecord, Long> {

    Page<FollowUpRecord> findByPatientId(Long patientId, Pageable pageable);

    List<FollowUpRecord> findByPatientIdOrderByFollowUpDateDesc(Long patientId);

    Page<FollowUpRecord> findByDoctorId(Long doctorId, Pageable pageable);

    @Query("SELECT f FROM FollowUpRecord f WHERE f.nextFollowUpDate = :date AND f.isReminderSent = false")
    List<FollowUpRecord> findRemindersForDate(@Param("date") LocalDate date);

    @Query("SELECT f FROM FollowUpRecord f WHERE f.nextFollowUpDate BETWEEN :startDate AND :endDate")
    List<FollowUpRecord> findUpcomingFollowUps(@Param("startDate") LocalDate startDate,
                                                @Param("endDate") LocalDate endDate);

    long countByStatus(String status);

    @Query("SELECT COUNT(f) FROM FollowUpRecord f WHERE f.followUpDate BETWEEN :startDate AND :endDate")
    long countByFollowUpDateBetween(@Param("startDate") LocalDate startDate,
                                     @Param("endDate") LocalDate endDate);

    @Query("SELECT f.followUpType, COUNT(f) FROM FollowUpRecord f GROUP BY f.followUpType")
    List<Object[]> countByFollowUpType();
}
