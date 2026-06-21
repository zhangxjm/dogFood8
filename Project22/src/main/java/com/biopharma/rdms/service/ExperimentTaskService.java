package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.ExperimentTask;
import com.biopharma.rdms.repository.ExperimentTaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ExperimentTaskService {

    @Autowired
    private ExperimentTaskRepository experimentTaskRepository;

    public List<ExperimentTask> listByExperimentId(Long experimentId) {
        return experimentTaskRepository.findByExperimentId(experimentId);
    }

    public ExperimentTask save(ExperimentTask task) {
        return experimentTaskRepository.save(task);
    }

    public ExperimentTask updateStatus(Long id, String status) {
        Optional<ExperimentTask> optional = experimentTaskRepository.findById(id);
        if (optional.isPresent()) {
            ExperimentTask task = optional.get();
            task.setStatus(status);
            return experimentTaskRepository.save(task);
        }
        return null;
    }

    public void delete(Long id) {
        experimentTaskRepository.deleteById(id);
    }
}
