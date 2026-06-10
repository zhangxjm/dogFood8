package com.community.health.repository;

import com.community.health.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    Page<Patient> findByNameContaining(String name, Pageable pageable);

    Page<Patient> findByDiseaseType(String diseaseType, Pageable pageable);

    @Query("SELECT p FROM Patient p WHERE (:name IS NULL OR p.name LIKE %:name%) " +
           "AND (:diseaseType IS NULL OR p.diseaseType = :diseaseType) " +
           "AND (:status IS NULL OR p.status = :status)")
    Page<Patient> findByConditions(@Param("name") String name,
                                    @Param("diseaseType") String diseaseType,
                                    @Param("status") String status,
                                    Pageable pageable);

    Patient findByIdCard(String idCard);

    List<Patient> findByPrimaryDoctorId(Long doctorId);

    long countByStatus(String status);

    @Query("SELECT p.diseaseType, COUNT(p) FROM Patient p GROUP BY p.diseaseType")
    List<Object[]> countByDiseaseType();
}
