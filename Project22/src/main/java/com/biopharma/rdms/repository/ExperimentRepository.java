package com.biopharma.rdms.repository;

import com.biopharma.rdms.entity.Experiment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExperimentRepository extends JpaRepository<Experiment, Long> {

    List<Experiment> findByDrugId(Long drugId);

    List<Experiment> findByTeamId(Long teamId);
}
