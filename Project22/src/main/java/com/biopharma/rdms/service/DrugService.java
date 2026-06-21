package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.Drug;
import com.biopharma.rdms.repository.DrugRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DrugService {

    @Autowired
    private DrugRepository drugRepository;

    public List<Drug> list() {
        try {
            return drugRepository.findAll();
        } catch (Exception e) {
            throw new RuntimeException("获取药品列表失败: " + e.getMessage(), e);
        }
    }

    public List<Drug> listByTeamId(Long teamId) {
        try {
            return drugRepository.findByTeamId(teamId);
        } catch (Exception e) {
            throw new RuntimeException("根据团队获取药品列表失败: " + e.getMessage(), e);
        }
    }

    public Drug save(Drug drug) {
        try {
            return drugRepository.save(drug);
        } catch (Exception e) {
            throw new RuntimeException("保存药品失败: " + e.getMessage(), e);
        }
    }

    public Drug getById(Long id) {
        try {
            return drugRepository.findById(id).orElse(null);
        } catch (Exception e) {
            throw new RuntimeException("获取药品失败: " + e.getMessage(), e);
        }
    }

    public void delete(Long id) {
        try {
            drugRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("删除药品失败: " + e.getMessage(), e);
        }
    }
}
