package com.biopharma.rdms.repository;

import com.biopharma.rdms.entity.Reagent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReagentRepository extends JpaRepository<Reagent, Long> {

    List<Reagent> findByTeamId(Long teamId);
}
