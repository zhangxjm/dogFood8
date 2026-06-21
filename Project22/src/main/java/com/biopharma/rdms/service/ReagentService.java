package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.Reagent;
import com.biopharma.rdms.repository.ReagentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReagentService {

    @Autowired
    private ReagentRepository reagentRepository;

    public List<Reagent> list() {
        try {
            return reagentRepository.findAll();
        } catch (Exception e) {
            throw new RuntimeException("获取试剂列表失败: " + e.getMessage(), e);
        }
    }

    public List<Reagent> listByTeamId(Long teamId) {
        try {
            return reagentRepository.findByTeamId(teamId);
        } catch (Exception e) {
            throw new RuntimeException("根据团队获取试剂列表失败: " + e.getMessage(), e);
        }
    }

    public Reagent save(Reagent reagent) {
        try {
            return reagentRepository.save(reagent);
        } catch (Exception e) {
            throw new RuntimeException("保存试剂失败: " + e.getMessage(), e);
        }
    }

    public Reagent getById(Long id) {
        try {
            return reagentRepository.findById(id).orElse(null);
        } catch (Exception e) {
            throw new RuntimeException("获取试剂失败: " + e.getMessage(), e);
        }
    }

    public void delete(Long id) {
        try {
            reagentRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("删除试剂失败: " + e.getMessage(), e);
        }
    }

    public Reagent updateStock(Long id, Double quantity) {
        try {
            Reagent reagent = reagentRepository.findById(id).orElse(null);
            if (reagent == null) {
                return null;
            }
            reagent.setQuantity(quantity);
            return reagentRepository.save(reagent);
        } catch (Exception e) {
            throw new RuntimeException("更新试剂库存失败: " + e.getMessage(), e);
        }
    }
}
