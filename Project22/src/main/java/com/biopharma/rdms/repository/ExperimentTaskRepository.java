package com.biopharma.rdms.repository;

import com.biopharma.rdms.entity.ExperimentTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExperimentTaskRepository extends JpaRepository<ExperimentTask, Long> {

    List<ExperimentTask> findByExperimentId(Long experimentId);
}
