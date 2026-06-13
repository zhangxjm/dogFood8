package com.scf.logistics.service;

import com.scf.logistics.entity.Shipment;
import com.scf.logistics.repository.ShipmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class ShipmentService {

    @Autowired
    private ShipmentRepository shipmentRepository;

    public Shipment save(Shipment shipment) {
        if (shipment.getShipmentNo() == null || shipment.getShipmentNo().isEmpty()) {
            shipment.setShipmentNo(generateShipmentNo());
        }
        LocalDateTime now = LocalDateTime.now();
        if (shipment.getCreateTime() == null) {
            shipment.setCreateTime(now);
        }
        shipment.setUpdateTime(now);
        return shipmentRepository.save(shipment);
    }

    public Optional<Shipment> findById(Long id) {
        return shipmentRepository.findById(id);
    }

    public List<Shipment> findByLogisticsId(Long logisticsId) {
        return shipmentRepository.findByLogisticsId(logisticsId);
    }

    public List<Shipment> findByOrderId(Long orderId) {
        return shipmentRepository.findByOrderId(orderId);
    }

    public List<Shipment> findAll() {
        return shipmentRepository.findAll();
    }

    public Shipment updateStatus(Long id, String status) {
        Optional<Shipment> optional = shipmentRepository.findById(id);
        if (optional.isPresent()) {
            Shipment shipment = optional.get();
            shipment.setStatus(status);
            shipment.setUpdateTime(LocalDateTime.now());
            return shipmentRepository.save(shipment);
        }
        return null;
    }

    public Shipment deliver(Long id) {
        Optional<Shipment> optional = shipmentRepository.findById(id);
        if (optional.isPresent()) {
            Shipment shipment = optional.get();
            shipment.setStatus("DELIVERED");
            shipment.setDeliverTime(LocalDateTime.now());
            shipment.setUpdateTime(LocalDateTime.now());
            return shipmentRepository.save(shipment);
        }
        return null;
    }

    private String generateShipmentNo() {
        return "SHP" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + String.format("%04d", (int) (Math.random() * 10000));
    }
}
