package com.scf.logistics.repository;

import com.scf.logistics.entity.LogisticsTrack;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LogisticsTrackRepository extends JpaRepository<LogisticsTrack, Long> {
    List<LogisticsTrack> findByShipmentIdOrderByTrackTimeDesc(Long shipmentId);
}
