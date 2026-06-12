package com.scf.risk.repository;

import com.scf.risk.entity.RiskAssessment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RiskAssessmentRepository extends JpaRepository<RiskAssessment, Long> {

    List<RiskAssessment> findByEntityIdAndEntityType(Long entityId, String entityType);

    List<RiskAssessment> findByAssessmentType(String assessmentType);
}
