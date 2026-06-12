package com.scf.logistics.repository;

import com.scf.logistics.entity.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {
    List<Shipment> findByLogisticsId(Long logisticsId);
    List<Shipment> findByOrderId(Long orderId);
}
