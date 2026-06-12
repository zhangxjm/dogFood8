package com.scf.logistics.service;

import com.scf.logistics.entity.CargoConfirmation;
import com.scf.logistics.repository.CargoConfirmationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class CargoConfirmationService {

    @Autowired
    private CargoConfirmationRepository cargoConfirmationRepository;

    public CargoConfirmation save(CargoConfirmation cargoConfirmation) {
        if (cargoConfirmation.getConfirmationNo() == null || cargoConfirmation.getConfirmationNo().isEmpty()) {
            cargoConfirmation.setConfirmationNo(generateConfirmationNo());
        }
        LocalDateTime now = LocalDateTime.now();
        if (cargoConfirmation.getCreateTime() == null) {
            cargoConfirmation.setCreateTime(now);
        }
        cargoConfirmation.setUpdateTime(now);
        return cargoConfirmationRepository.save(cargoConfirmation);
    }

    public List<CargoConfirmation> findByShipmentId(Long shipmentId) {
        return cargoConfirmationRepository.findByShipmentId(shipmentId);
    }

    public CargoConfirmation confirm(Long id, String confirmerName) {
        Optional<CargoConfirmation> optional = cargoConfirmationRepository.findById(id);
        if (optional.isPresent()) {
            CargoConfirmation cargoConfirmation = optional.get();
            cargoConfirmation.setConfirmationStatus("CONFIRMED");
            cargoConfirmation.setConfirmTime(LocalDateTime.now());
            cargoConfirmation.setConfirmerName(confirmerName);
            cargoConfirmation.setUpdateTime(LocalDateTime.now());
            return cargoConfirmationRepository.save(cargoConfirmation);
        }
        return null;
    }

    private String generateConfirmationNo() {
        return "CFM" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + String.format("%04d", (int) (Math.random() * 10000));
    }
}
