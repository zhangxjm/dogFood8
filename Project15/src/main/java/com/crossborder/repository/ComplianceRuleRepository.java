package com.crossborder.repository;

import com.crossborder.entity.ComplianceRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComplianceRuleRepository extends JpaRepository<ComplianceRule, Long> {
    Optional<ComplianceRule> findByRuleCode(String ruleCode);
    List<ComplianceRule> findByRuleType(String ruleType);
    List<ComplianceRule> findByIsEnabledTrue();
}
