package com.scf.canal.repository;

import com.scf.canal.entity.DataMonitor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DataMonitorRepository extends JpaRepository<DataMonitor, Long> {

    List<DataMonitor> findByMonitorType(String monitorType);

    List<DataMonitor> findByStatus(String status);
}
