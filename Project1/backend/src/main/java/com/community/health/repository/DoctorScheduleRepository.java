package com.community.health.repository;

import com.community.health.entity.DoctorSchedule;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DoctorScheduleRepository extends JpaRepository<DoctorSchedule, Long> {

    Page<DoctorSchedule> findByDoctorId(Long doctorId, Pageable pageable);

    List<DoctorSchedule> findByDoctorIdAndScheduleDateBetween(Long doctorId, LocalDate startDate, LocalDate endDate);

    @Query("SELECT s FROM DoctorSchedule s WHERE s.scheduleDate = :date AND s.status = 'AVAILABLE'")
    List<DoctorSchedule> findByDate(@Param("date") LocalDate date);

    @Query("SELECT s FROM DoctorSchedule s WHERE s.doctorId = :doctorId AND s.scheduleDate = :date")
    List<DoctorSchedule> findByDoctorIdAndDate(@Param("doctorId") Long doctorId,
                                                @Param("date") LocalDate date);

    @Query("SELECT COUNT(s) FROM DoctorSchedule s WHERE s.doctorId = :doctorId " +
           "AND s.scheduleDate BETWEEN :startDate AND :endDate")
    long countByDoctorIdAndDateRange(@Param("doctorId") Long doctorId,
                                      @Param("startDate") LocalDate startDate,
                                      @Param("endDate") LocalDate endDate);
}
