package com.biopharma.rdms.repository;

import com.biopharma.rdms.entity.ClinicalData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClinicalDataRepository extends JpaRepository<ClinicalData, Long> {

    List<ClinicalData> findByDrugId(Long drugId);

    List<ClinicalData> findByPatientId(String patientId);
}
