package com.biopharma.rdms.repository;

import com.biopharma.rdms.entity.ExperimentData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExperimentDataRepository extends JpaRepository<ExperimentData, Long> {

    List<ExperimentData> findByExperimentId(Long experimentId);
}
