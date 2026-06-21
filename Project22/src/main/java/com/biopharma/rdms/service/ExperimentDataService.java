package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.ExperimentData;
import com.biopharma.rdms.repository.ExperimentDataRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExperimentDataService {

    @Autowired
    private ExperimentDataRepository experimentDataRepository;

    public List<ExperimentData> listByExperimentId(Long experimentId) {
        try {
            return experimentDataRepository.findByExperimentId(experimentId);
        } catch (Exception e) {
            throw new RuntimeException("根据实验获取数据列表失败: " + e.getMessage(), e);
        }
    }

    public ExperimentData save(ExperimentData experimentData) {
        try {
            return experimentDataRepository.save(experimentData);
        } catch (Exception e) {
            throw new RuntimeException("保存实验数据失败: " + e.getMessage(), e);
        }
    }

    public void delete(Long id) {
        try {
            experimentDataRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("删除实验数据失败: " + e.getMessage(), e);
        }
    }

    public ExperimentData getById(Long id) {
        try {
            return experimentDataRepository.findById(id).orElse(null);
        } catch (Exception e) {
            throw new RuntimeException("获取实验数据失败: " + e.getMessage(), e);
        }
    }
}
