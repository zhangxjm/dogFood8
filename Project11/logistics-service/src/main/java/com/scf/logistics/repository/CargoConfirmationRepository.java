package com.scf.logistics.repository;

import com.scf.logistics.entity.CargoConfirmation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CargoConfirmationRepository extends JpaRepository<CargoConfirmation, Long> {
    List<CargoConfirmation> findByShipmentId(Long shipmentId);
}
