package com.scf.logistics.service;

import com.scf.logistics.entity.LogisticsTrack;
import com.scf.logistics.repository.LogisticsTrackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class LogisticsTrackService {

    @Autowired
    private LogisticsTrackRepository logisticsTrackRepository;

    public LogisticsTrack addTrack(LogisticsTrack logisticsTrack) {
        if (logisticsTrack.getTrackTime() == null) {
            logisticsTrack.setTrackTime(LocalDateTime.now());
        }
        logisticsTrack.setCreateTime(LocalDateTime.now());
        return logisticsTrackRepository.save(logisticsTrack);
    }

    public List<LogisticsTrack> findByShipmentId(Long shipmentId) {
        return logisticsTrackRepository.findByShipmentIdOrderByTrackTimeDesc(shipmentId);
    }
}
