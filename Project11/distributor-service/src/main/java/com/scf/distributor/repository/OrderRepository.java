package com.scf.distributor.repository;

import com.scf.distributor.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByDistributorId(Long distributorId);
}
