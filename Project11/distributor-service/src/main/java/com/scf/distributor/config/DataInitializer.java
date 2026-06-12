package com.scf.distributor.config;

import com.scf.distributor.entity.FinancingApplication;
import com.scf.distributor.entity.FundFlow;
import com.scf.distributor.entity.Order;
import com.scf.distributor.repository.FinancingApplicationRepository;
import com.scf.distributor.repository.FundFlowRepository;
import com.scf.distributor.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private FinancingApplicationRepository financingApplicationRepository;

    @Autowired
    private FundFlowRepository fundFlowRepository;

    @Override
    public void run(String... args) {
        if (orderRepository.count() > 0) {
            return;
        }

        initOrders();
        initFinancingApplications();
        initFundFlows();
    }

    private void initOrders() {
        LocalDateTime now = LocalDateTime.now();

        Order o1 = new Order();
        o1.setOrderNo("ORD20240101001");
        o1.setDistributorId(3L);
        o1.setCoreEnterpriseId(1L);
        o1.setProductName("钢材");
        o1.setQuantity(100);
        o1.setUnitPrice(new BigDecimal("3500.00"));
        o1.setTotalAmount(new BigDecimal("350000.00"));
        o1.setOrderStatus("PENDING");
        o1.setCreateTime(now);
        o1.setUpdateTime(now);
        orderRepository.save(o1);

        Order o2 = new Order();
        o2.setOrderNo("ORD20240102001");
        o2.setDistributorId(3L);
        o2.setCoreEnterpriseId(1L);
        o2.setProductName("铜材");
        o2.setQuantity(50);
        o2.setUnitPrice(new BigDecimal("58000.00"));
        o2.setTotalAmount(new BigDecimal("2900000.00"));
        o2.setOrderStatus("CONFIRMED");
        o2.setCreateTime(now);
        o2.setUpdateTime(now);
        orderRepository.save(o2);

        Order o3 = new Order();
        o3.setOrderNo("ORD20240103001");
        o3.setDistributorId(4L);
        o3.setCoreEnterpriseId(2L);
        o3.setProductName("铝材");
        o3.setQuantity(200);
        o3.setUnitPrice(new BigDecimal("18000.00"));
        o3.setTotalAmount(new BigDecimal("3600000.00"));
        o3.setOrderStatus("SHIPPED");
        o3.setCreateTime(now);
        o3.setUpdateTime(now);
        orderRepository.save(o3);

        Order o4 = new Order();
        o4.setOrderNo("ORD20240104001");
        o4.setDistributorId(4L);
        o4.setCoreEnterpriseId(2L);
        o4.setProductName("塑料原料");
        o4.setQuantity(500);
        o4.setUnitPrice(new BigDecimal("8500.00"));
        o4.setTotalAmount(new BigDecimal("4250000.00"));
        o4.setOrderStatus("COMPLETED");
        o4.setCreateTime(now);
        o4.setUpdateTime(now);
        orderRepository.save(o4);

        Order o5 = new Order();
        o5.setOrderNo("ORD20240105001");
        o5.setDistributorId(3L);
        o5.setCoreEnterpriseId(2L);
        o5.setProductName("橡胶");
        o5.setQuantity(300);
        o5.setUnitPrice(new BigDecimal("12000.00"));
        o5.setTotalAmount(new BigDecimal("3600000.00"));
        o5.setOrderStatus("PENDING");
        o5.setCreateTime(now);
        o5.setUpdateTime(now);
        orderRepository.save(o5);
    }

    private void initFinancingApplications() {
        LocalDateTime now = LocalDateTime.now();

        FinancingApplication fa1 = new FinancingApplication();
        fa1.setApplicationNo("FIN20240101001");
        fa1.setDistributorId(3L);
        fa1.setReceivableId(1L);
        fa1.setFinancingAmount(new BigDecimal("2900000.00"));
        fa1.setFinancingRate(new BigDecimal("0.0450"));
        fa1.setFinancingPeriod(90);
        fa1.setPurpose("采购铜材周转资金");
        fa1.setStatus("PENDING_REVIEW");
        fa1.setCreateTime(now);
        fa1.setUpdateTime(now);
        financingApplicationRepository.save(fa1);

        FinancingApplication fa2 = new FinancingApplication();
        fa2.setApplicationNo("FIN20240102001");
        fa2.setDistributorId(4L);
        fa2.setReceivableId(2L);
        fa2.setFinancingAmount(new BigDecimal("3600000.00"));
        fa2.setFinancingRate(new BigDecimal("0.0380"));
        fa2.setFinancingPeriod(60);
        fa2.setPurpose("铝材订单融资");
        fa2.setStatus("APPROVED");
        fa2.setRiskScore(new BigDecimal("72.50"));
        fa2.setReviewerId(10L);
        fa2.setReviewTime(now);
        fa2.setCreateTime(now);
        fa2.setUpdateTime(now);
        financingApplicationRepository.save(fa2);

        FinancingApplication fa3 = new FinancingApplication();
        fa3.setApplicationNo("FIN20240103001");
        fa3.setDistributorId(4L);
        fa3.setReceivableId(3L);
        fa3.setFinancingAmount(new BigDecimal("4250000.00"));
        fa3.setFinancingRate(new BigDecimal("0.0420"));
        fa3.setFinancingPeriod(120);
        fa3.setPurpose("塑料原料采购融资");
        fa3.setStatus("DISBURSED");
        fa3.setRiskScore(new BigDecimal("65.80"));
        fa3.setReviewerId(10L);
        fa3.setReviewTime(now);
        fa3.setCreateTime(now);
        fa3.setUpdateTime(now);
        financingApplicationRepository.save(fa3);
    }

    private void initFundFlows() {
        LocalDateTime now = LocalDateTime.now();

        FundFlow ff1 = new FundFlow();
        ff1.setFlowNo("FLW20240103001");
        ff1.setApplicationId(3L);
        ff1.setFromAccount("银行资金池");
        ff1.setToAccount("经销商4号账户");
        ff1.setAmount(new BigDecimal("4250000.00"));
        ff1.setFlowType("DISBURSE");
        ff1.setDescription("塑料原料采购融资放款");
        ff1.setCreateTime(now);
        fundFlowRepository.save(ff1);

        FundFlow ff2 = new FundFlow();
        ff2.setFlowNo("FLW20240104001");
        ff2.setApplicationId(3L);
        ff2.setFromAccount("经销商4号账户");
        ff2.setToAccount("还款账户");
        ff2.setAmount(new BigDecimal("1000000.00"));
        ff2.setFlowType("REPAY");
        ff2.setDescription("部分还款");
        ff2.setCreateTime(now);
        fundFlowRepository.save(ff2);
    }
}
