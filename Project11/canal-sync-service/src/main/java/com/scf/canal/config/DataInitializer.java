package com.scf.canal.config;

import com.scf.canal.entity.DataMonitor;
import com.scf.canal.entity.SupplyChainNode;
import com.scf.canal.entity.SyncRecord;
import com.scf.canal.repository.DataMonitorRepository;
import com.scf.canal.repository.SupplyChainNodeRepository;
import com.scf.canal.repository.SyncRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private DataMonitorRepository dataMonitorRepository;

    @Autowired
    private SupplyChainNodeRepository supplyChainNodeRepository;

    @Autowired
    private SyncRecordRepository syncRecordRepository;

    @Override
    public void run(String... args) {
        if (dataMonitorRepository.count() == 0) {
            initDataMonitors();
        }
        if (supplyChainNodeRepository.count() == 0) {
            initSupplyChainNodes();
        }
        if (syncRecordRepository.count() == 0) {
            initSyncRecords();
        }
    }

    private void initDataMonitors() {
        LocalDateTime now = LocalDateTime.now();

        DataMonitor m1 = new DataMonitor();
        m1.setMonitorType("ENTERPRISE");
        m1.setSourceService("core-enterprise-service");
        m1.setRecordCount(10L);
        m1.setLastSyncTime(now);
        m1.setStatus("NORMAL");
        m1.setCreateTime(now);
        m1.setUpdateTime(now);
        dataMonitorRepository.save(m1);

        DataMonitor m2 = new DataMonitor();
        m2.setMonitorType("ORDER");
        m2.setSourceService("distributor-service");
        m2.setRecordCount(25L);
        m2.setLastSyncTime(now);
        m2.setStatus("NORMAL");
        m2.setCreateTime(now);
        m2.setUpdateTime(now);
        dataMonitorRepository.save(m2);

        DataMonitor m3 = new DataMonitor();
        m3.setMonitorType("SHIPMENT");
        m3.setSourceService("logistics-service");
        m3.setRecordCount(8L);
        m3.setLastSyncTime(now);
        m3.setStatus("NORMAL");
        m3.setCreateTime(now);
        m3.setUpdateTime(now);
        dataMonitorRepository.save(m3);

        DataMonitor m4 = new DataMonitor();
        m4.setMonitorType("FINANCING");
        m4.setSourceService("distributor-service");
        m4.setRecordCount(5L);
        m4.setLastSyncTime(now);
        m4.setStatus("NORMAL");
        m4.setCreateTime(now);
        m4.setUpdateTime(now);
        dataMonitorRepository.save(m4);

        DataMonitor m5 = new DataMonitor();
        m5.setMonitorType("RECEIVABLE");
        m5.setSourceService("core-enterprise-service");
        m5.setRecordCount(12L);
        m5.setLastSyncTime(now);
        m5.setStatus("NORMAL");
        m5.setCreateTime(now);
        m5.setUpdateTime(now);
        dataMonitorRepository.save(m5);
    }

    private void initSupplyChainNodes() {
        LocalDateTime now = LocalDateTime.now();

        SupplyChainNode n1 = new SupplyChainNode();
        n1.setNodeType("CORE_ENTERPRISE");
        n1.setNodeId(1L);
        n1.setNodeName("华夏集团");
        n1.setStatus("ACTIVE");
        n1.setBusinessVolume(new BigDecimal("50000000"));
        n1.setRiskScore(new BigDecimal("15.50"));
        n1.setLastUpdateTime(now);
        n1.setCreateTime(now);
        supplyChainNodeRepository.save(n1);

        SupplyChainNode n2 = new SupplyChainNode();
        n2.setNodeType("CORE_ENTERPRISE");
        n2.setNodeId(2L);
        n2.setNodeName("中信集团");
        n2.setStatus("ACTIVE");
        n2.setBusinessVolume(new BigDecimal("80000000"));
        n2.setRiskScore(new BigDecimal("12.30"));
        n2.setLastUpdateTime(now);
        n2.setCreateTime(now);
        supplyChainNodeRepository.save(n2);

        SupplyChainNode n3 = new SupplyChainNode();
        n3.setNodeType("DISTRIBUTOR");
        n3.setNodeId(3L);
        n3.setNodeName("华东经销商A");
        n3.setParentNodeId(1L);
        n3.setStatus("ACTIVE");
        n3.setBusinessVolume(new BigDecimal("5000000"));
        n3.setRiskScore(new BigDecimal("35.20"));
        n3.setLastUpdateTime(now);
        n3.setCreateTime(now);
        supplyChainNodeRepository.save(n3);

        SupplyChainNode n4 = new SupplyChainNode();
        n4.setNodeType("DISTRIBUTOR");
        n4.setNodeId(4L);
        n4.setNodeName("华南经销商B");
        n4.setParentNodeId(1L);
        n4.setStatus("ACTIVE");
        n4.setBusinessVolume(new BigDecimal("3800000"));
        n4.setRiskScore(new BigDecimal("42.10"));
        n4.setLastUpdateTime(now);
        n4.setCreateTime(now);
        supplyChainNodeRepository.save(n4);

        SupplyChainNode n5 = new SupplyChainNode();
        n5.setNodeType("DISTRIBUTOR");
        n5.setNodeId(5L);
        n5.setNodeName("华北经销商C");
        n5.setParentNodeId(2L);
        n5.setStatus("INACTIVE");
        n5.setBusinessVolume(new BigDecimal("1200000"));
        n5.setRiskScore(new BigDecimal("68.00"));
        n5.setLastUpdateTime(now);
        n5.setCreateTime(now);
        supplyChainNodeRepository.save(n5);

        SupplyChainNode n6 = new SupplyChainNode();
        n6.setNodeType("LOGISTICS");
        n6.setNodeId(6L);
        n6.setNodeName("顺达物流");
        n6.setStatus("ACTIVE");
        n6.setBusinessVolume(new BigDecimal("8000000"));
        n6.setRiskScore(new BigDecimal("22.50"));
        n6.setLastUpdateTime(now);
        n6.setCreateTime(now);
        supplyChainNodeRepository.save(n6);

        SupplyChainNode n7 = new SupplyChainNode();
        n7.setNodeType("LOGISTICS");
        n7.setNodeId(7L);
        n7.setNodeName("中远物流");
        n7.setStatus("ACTIVE");
        n7.setBusinessVolume(new BigDecimal("12000000"));
        n7.setRiskScore(new BigDecimal("18.80"));
        n7.setLastUpdateTime(now);
        n7.setCreateTime(now);
        supplyChainNodeRepository.save(n7);

        SupplyChainNode n8 = new SupplyChainNode();
        n8.setNodeType("FINANCING");
        n8.setNodeId(8L);
        n8.setNodeName("招商银行");
        n8.setStatus("ACTIVE");
        n8.setBusinessVolume(new BigDecimal("200000000"));
        n8.setRiskScore(new BigDecimal("8.50"));
        n8.setLastUpdateTime(now);
        n8.setCreateTime(now);
        supplyChainNodeRepository.save(n8);
    }

    private void initSyncRecords() {
        LocalDateTime now = LocalDateTime.now();
        String[] tableNames = {"t_enterprise", "t_order", "t_shipment", "t_financing_application", "t_receivable"};
        String[] operationTypes = {"INSERT", "UPDATE"};

        for (int i = 0; i < 20; i++) {
            SyncRecord record = new SyncRecord();
            record.setTableName(tableNames[i % tableNames.length]);
            record.setOperationType(operationTypes[i % operationTypes.length]);
            record.setRecordId((long) (i + 1));
            record.setSourceDatabase("scf_master");
            record.setSourceTable(tableNames[i % tableNames.length]);
            record.setCreateTime(now.minusMinutes(20 - i));

            if (i == 5 || i == 13) {
                record.setSyncStatus("FAILED");
                record.setErrorMessage("连接超时");
            } else {
                record.setSyncStatus("SUCCESS");
            }

            syncRecordRepository.save(record);
        }
    }
}
