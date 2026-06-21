package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.Experiment;
import com.biopharma.rdms.repository.ExperimentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExperimentService {

    @Autowired
    private ExperimentRepository experimentRepository;

    public List<Experiment> list() {
        try {
            return experimentRepository.findAll();
        } catch (Exception e) {
            throw new RuntimeException("获取实验列表失败: " + e.getMessage(), e);
        }
    }

    public List<Experiment> listByDrugId(Long drugId) {
        try {
            return experimentRepository.findByDrugId(drugId);
        } catch (Exception e) {
            throw new RuntimeException("根据药品获取实验列表失败: " + e.getMessage(), e);
        }
    }

    public List<Experiment> listByTeamId(Long teamId) {
        try {
            return experimentRepository.findByTeamId(teamId);
        } catch (Exception e) {
            throw new RuntimeException("根据团队获取实验列表失败: " + e.getMessage(), e);
        }
    }

    public Experiment save(Experiment experiment) {
        try {
            return experimentRepository.save(experiment);
        } catch (Exception e) {
            throw new RuntimeException("保存实验失败: " + e.getMessage(), e);
        }
    }

    public Experiment getById(Long id) {
        try {
            return experimentRepository.findById(id).orElse(null);
        } catch (Exception e) {
            throw new RuntimeException("获取实验失败: " + e.getMessage(), e);
        }
    }

    public void delete(Long id) {
        try {
            experimentRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("删除实验失败: " + e.getMessage(), e);
        }
    }

    public Experiment updateProgress(Long id, Integer progress) {
        try {
            Experiment experiment = experimentRepository.findById(id).orElse(null);
            if (experiment == null) {
                return null;
            }
            experiment.setProgress(progress);
            return experimentRepository.save(experiment);
        } catch (Exception e) {
            throw new RuntimeException("更新实验进度失败: " + e.getMessage(), e);
        }
    }
}
