package com.scf.canal.controller;

import com.scf.canal.entity.DataMonitor;
import com.scf.canal.entity.SyncRecord;
import com.scf.canal.repository.DataMonitorRepository;
import com.scf.canal.repository.SyncRecordRepository;
import com.scf.canal.repository.SupplyChainNodeRepository;
import com.scf.common.model.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    @Autowired
    private SyncRecordRepository syncRecordRepository;

    @Autowired
    private DataMonitorRepository dataMonitorRepository;

    @Autowired
    private SupplyChainNodeRepository supplyChainNodeRepository;

    @GetMapping("/overview")
    public Result<Map<String, Object>> overview() {
        Map<String, Object> stats = new HashMap<>();

        long totalSyncs = syncRecordRepository.count();
        stats.put("totalSyncs", totalSyncs);

        List<SyncRecord> successRecords = syncRecordRepository.findBySyncStatus("SUCCESS");
        List<SyncRecord> failedRecords = syncRecordRepository.findBySyncStatus("FAILED");
        double successRate = totalSyncs > 0 ? (double) successRecords.size() / totalSyncs * 100 : 0;
        stats.put("successRate", String.format("%.1f%%", successRate));

        List<DataMonitor> normalMonitors = dataMonitorRepository.findByStatus("NORMAL");
        stats.put("activeMonitors", normalMonitors.size());

        List<DataMonitor> warningMonitors = dataMonitorRepository.findByStatus("WARNING");
        List<DataMonitor> errorMonitors = dataMonitorRepository.findByStatus("ERROR");
        stats.put("warningCount", warningMonitors.size() + errorMonitors.size());

        stats.put("chainNodes", supplyChainNodeRepository.count());

        List<SyncRecord> allRecords = syncRecordRepository.findAll();
        allRecords.sort((a, b) -> {
            if (a.getCreateTime() == null || b.getCreateTime() == null) return 0;
            return b.getCreateTime().compareTo(a.getCreateTime());
        });
        if (allRecords.size() > 10) {
            stats.put("recentSyncs", allRecords.subList(0, 10));
        } else {
            stats.put("recentSyncs", allRecords);
        }

        return Result.ok(stats);
    }
}
