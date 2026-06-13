package com.scf.core.service;

import com.scf.core.entity.Receivable;
import com.scf.core.repository.ReceivableRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ReceivableService {

    @Autowired
    private ReceivableRepository receivableRepository;

    public Receivable save(Receivable receivable) {
        return receivableRepository.save(receivable);
    }

    public Optional<Receivable> findById(Long id) {
        return receivableRepository.findById(id);
    }

    public List<Receivable> findByEnterpriseId(Long enterpriseId) {
        return receivableRepository.findByEnterpriseId(enterpriseId);
    }

    public List<Receivable> findAll() {
        return receivableRepository.findAll();
    }

    public Receivable confirmReceivable(Long id) {
        Optional<Receivable> optional = receivableRepository.findById(id);
        if (optional.isPresent()) {
            Receivable receivable = optional.get();
            receivable.setStatus("CONFIRMED");
            return receivableRepository.save(receivable);
        }
        return null;
    }
}
