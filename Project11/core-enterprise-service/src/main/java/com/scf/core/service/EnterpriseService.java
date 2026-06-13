package com.scf.core.service;

import com.scf.core.entity.Enterprise;
import com.scf.core.repository.EnterpriseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EnterpriseService {

    @Autowired
    private EnterpriseRepository enterpriseRepository;

    public Enterprise save(Enterprise enterprise) {
        return enterpriseRepository.save(enterprise);
    }

    public Optional<Enterprise> findById(Long id) {
        return enterpriseRepository.findById(id);
    }

    public List<Enterprise> findAll() {
        return enterpriseRepository.findByStatusNot("DELETED");
    }

    public List<Enterprise> findByName(String enterpriseName) {
        if (enterpriseName == null || enterpriseName.trim().isEmpty()) {
            return enterpriseRepository.findByStatusNot("DELETED");
        }
        return enterpriseRepository.findByEnterpriseNameContainingAndStatusNot(enterpriseName.trim(), "DELETED");
    }

    public boolean delete(Long id) {
        Optional<Enterprise> optional = enterpriseRepository.findById(id);
        if (optional.isPresent()) {
            Enterprise enterprise = optional.get();
            enterprise.setStatus("DELETED");
            enterpriseRepository.save(enterprise);
            return true;
        }
        return false;
    }

    public Enterprise updateCreditRating(Long id, String rating) {
        Optional<Enterprise> optional = enterpriseRepository.findById(id);
        if (optional.isPresent()) {
            Enterprise enterprise = optional.get();
            enterprise.setCreditRating(rating);
            return enterpriseRepository.save(enterprise);
        }
        return null;
    }
}
