package com.scf.distributor.service;

import com.scf.distributor.entity.FinancingApplication;
import com.scf.distributor.entity.FundFlow;
import com.scf.distributor.repository.FinancingApplicationRepository;
import com.scf.distributor.repository.FundFlowRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class FinancingService {

    @Autowired
    private FinancingApplicationRepository financingApplicationRepository;

    @Autowired
    private FundFlowRepository fundFlowRepository;

    public FinancingApplication save(FinancingApplication application) {
        String applicationNo = "FIN" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS"));
        application.setApplicationNo(applicationNo);
        application.setStatus("PENDING_REVIEW");
        application.setCreateTime(LocalDateTime.now());
        application.setUpdateTime(LocalDateTime.now());
        return financingApplicationRepository.save(application);
    }

    public Optional<FinancingApplication> findById(Long id) {
        return financingApplicationRepository.findById(id);
    }

    public List<FinancingApplication> findByDistributorId(Long distributorId) {
        return financingApplicationRepository.findByDistributorId(distributorId);
    }

    public List<FinancingApplication> findAll() {
        return financingApplicationRepository.findAll();
    }

    public FinancingApplication approve(Long id, BigDecimal riskScore) {
        Optional<FinancingApplication> optional = financingApplicationRepository.findById(id);
        if (optional.isPresent()) {
            FinancingApplication app = optional.get();
            app.setStatus("APPROVED");
            app.setRiskScore(riskScore);
            app.setReviewTime(LocalDateTime.now());
            app.setUpdateTime(LocalDateTime.now());
            return financingApplicationRepository.save(app);
        }
        return null;
    }

    public FinancingApplication reject(Long id) {
        Optional<FinancingApplication> optional = financingApplicationRepository.findById(id);
        if (optional.isPresent()) {
            FinancingApplication app = optional.get();
            app.setStatus("REJECTED");
            app.setUpdateTime(LocalDateTime.now());
            return financingApplicationRepository.save(app);
        }
        return null;
    }

    @Transactional
    public FinancingApplication disburse(Long id, FundFlow fundFlow) {
        Optional<FinancingApplication> optional = financingApplicationRepository.findById(id);
        if (optional.isPresent()) {
            FinancingApplication app = optional.get();
            app.setStatus("DISBURSED");
            app.setUpdateTime(LocalDateTime.now());
            financingApplicationRepository.save(app);

            fundFlow.setApplicationId(id);
            fundFlow.setFlowType("DISBURSE");
            fundFlow.setCreateTime(LocalDateTime.now());
            fundFlowRepository.save(fundFlow);

            return app;
        }
        return null;
    }
}
