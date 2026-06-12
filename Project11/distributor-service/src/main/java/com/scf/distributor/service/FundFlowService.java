package com.scf.distributor.service;

import com.scf.distributor.entity.FundFlow;
import com.scf.distributor.repository.FundFlowRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FundFlowService {

    @Autowired
    private FundFlowRepository fundFlowRepository;

    public FundFlow save(FundFlow fundFlow) {
        fundFlow.setCreateTime(LocalDateTime.now());
        return fundFlowRepository.save(fundFlow);
    }

    public List<FundFlow> findByApplicationId(Long applicationId) {
        return fundFlowRepository.findByApplicationId(applicationId);
    }

    public List<FundFlow> traceFundFlow(Long applicationId) {
        return fundFlowRepository.findByApplicationId(applicationId);
    }
}
