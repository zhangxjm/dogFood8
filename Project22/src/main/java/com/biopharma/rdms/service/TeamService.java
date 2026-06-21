package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.Team;
import com.biopharma.rdms.repository.TeamRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TeamService {

    @Autowired
    private TeamRepository teamRepository;

    public List<Team> list() {
        try {
            return teamRepository.findAll();
        } catch (Exception e) {
            throw new RuntimeException("获取团队列表失败: " + e.getMessage(), e);
        }
    }

    public Team save(Team team) {
        try {
            return teamRepository.save(team);
        } catch (Exception e) {
            throw new RuntimeException("保存团队失败: " + e.getMessage(), e);
        }
    }

    public Team getById(Long id) {
        try {
            return teamRepository.findById(id).orElse(null);
        } catch (Exception e) {
            throw new RuntimeException("获取团队失败: " + e.getMessage(), e);
        }
    }

    public void delete(Long id) {
        try {
            teamRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("删除团队失败: " + e.getMessage(), e);
        }
    }
}
