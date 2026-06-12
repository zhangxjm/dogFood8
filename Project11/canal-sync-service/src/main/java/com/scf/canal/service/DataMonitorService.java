package com.scf.canal.service;

import com.scf.canal.entity.DataMonitor;
import com.scf.canal.repository.DataMonitorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class DataMonitorService {

    @Autowired
    private DataMonitorRepository dataMonitorRepository;

    public DataMonitor updateMonitor(String monitorType, String sourceService, Long recordCount) {
        List<DataMonitor> existing = dataMonitorRepository.findByMonitorType(monitorType);
        DataMonitor monitor;
        if (existing.isEmpty()) {
            monitor = new DataMonitor();
            monitor.setMonitorType(monitorType);
            monitor.setSourceService(sourceService);
            monitor.setRecordCount(recordCount);
            monitor.setStatus("NORMAL");
            monitor.setCreateTime(LocalDateTime.now());
        } else {
            monitor = existing.get(0);
            monitor.setRecordCount(recordCount);
        }
        monitor.setLastSyncTime(LocalDateTime.now());
        monitor.setUpdateTime(LocalDateTime.now());
        return dataMonitorRepository.save(monitor);
    }

    public List<DataMonitor> getMonitorByType(String monitorType) {
        return dataMonitorRepository.findByMonitorType(monitorType);
    }

    public List<DataMonitor> getWarnings() {
        List<DataMonitor> warnings = new ArrayList<>();
        warnings.addAll(dataMonitorRepository.findByStatus("WARNING"));
        warnings.addAll(dataMonitorRepository.findByStatus("ERROR"));
        return warnings;
    }

    @Scheduled(fixedRate = 60000)
    public void checkMonitorStatus() {
        List<DataMonitor> monitors = dataMonitorRepository.findAll();
        for (DataMonitor monitor : monitors) {
            double rand = Math.random();
            if (rand < 0.05) {
                monitor.setStatus("ERROR");
                monitor.setMonitorMessage("数据同步中断");
            } else if (rand < 0.25) {
                monitor.setStatus("WARNING");
                monitor.setMonitorMessage("数据同步延迟");
            }
            monitor.setUpdateTime(LocalDateTime.now());
            dataMonitorRepository.save(monitor);
        }
    }

    public List<DataMonitor> getAllMonitors() {
        return dataMonitorRepository.findAll();
    }
}
