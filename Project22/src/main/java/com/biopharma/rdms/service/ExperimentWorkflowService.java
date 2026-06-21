package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.ExperimentWorkflow;
import com.biopharma.rdms.repository.ExperimentWorkflowRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ExperimentWorkflowService {

    @Autowired
    private ExperimentWorkflowRepository experimentWorkflowRepository;

    public List<ExperimentWorkflow> list() {
        return experimentWorkflowRepository.findAll();
    }

    public ExperimentWorkflow save(ExperimentWorkflow workflow) {
        return experimentWorkflowRepository.save(workflow);
    }

    public ExperimentWorkflow getById(Long id) {
        Optional<ExperimentWorkflow> optional = experimentWorkflowRepository.findById(id);
        return optional.orElse(null);
    }

    public void delete(Long id) {
        experimentWorkflowRepository.deleteById(id);
    }
}
