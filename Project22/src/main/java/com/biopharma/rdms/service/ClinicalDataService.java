package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.ClinicalData;
import com.biopharma.rdms.repository.ClinicalDataRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClinicalDataService {

    @Autowired
    private ClinicalDataRepository clinicalDataRepository;

    public List<ClinicalData> list() {
        try {
            return clinicalDataRepository.findAll();
        } catch (Exception e) {
            throw new RuntimeException("获取临床数据列表失败: " + e.getMessage(), e);
        }
    }

    public List<ClinicalData> listByDrugId(Long drugId) {
        try {
            return clinicalDataRepository.findByDrugId(drugId);
        } catch (Exception e) {
            throw new RuntimeException("根据药品获取临床数据列表失败: " + e.getMessage(), e);
        }
    }

    public List<ClinicalData> listByPatientId(String patientId) {
        try {
            return clinicalDataRepository.findByPatientId(patientId);
        } catch (Exception e) {
            throw new RuntimeException("根据患者获取临床数据列表失败: " + e.getMessage(), e);
        }
    }

    public ClinicalData save(ClinicalData clinicalData) {
        try {
            return clinicalDataRepository.save(clinicalData);
        } catch (Exception e) {
            throw new RuntimeException("保存临床数据失败: " + e.getMessage(), e);
        }
    }

    public ClinicalData getById(Long id) {
        try {
            return clinicalDataRepository.findById(id).orElse(null);
        } catch (Exception e) {
            throw new RuntimeException("获取临床数据失败: " + e.getMessage(), e);
        }
    }

    public void delete(Long id) {
        try {
            clinicalDataRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("删除临床数据失败: " + e.getMessage(), e);
        }
    }
}
