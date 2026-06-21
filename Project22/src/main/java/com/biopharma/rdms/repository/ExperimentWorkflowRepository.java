package com.biopharma.rdms.repository;

import com.biopharma.rdms.entity.ExperimentWorkflow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExperimentWorkflowRepository extends JpaRepository<ExperimentWorkflow, Long> {
}
