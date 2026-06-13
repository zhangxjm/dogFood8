package com.scf.distributor.service;

import com.scf.distributor.entity.Order;
import com.scf.distributor.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    public Order save(Order order) {
        order.setCreateTime(LocalDateTime.now());
        order.setUpdateTime(LocalDateTime.now());
        return orderRepository.save(order);
    }

    public Optional<Order> findById(Long id) {
        return orderRepository.findById(id);
    }

    public List<Order> findByDistributorId(Long distributorId) {
        return orderRepository.findByDistributorId(distributorId);
    }

    public List<Order> findAll() {
        return orderRepository.findAll();
    }

    public Order updateStatus(Long id, String status) {
        Optional<Order> optional = orderRepository.findById(id);
        if (optional.isPresent()) {
            Order order = optional.get();
            order.setOrderStatus(status);
            order.setUpdateTime(LocalDateTime.now());
            return orderRepository.save(order);
        }
        return null;
    }
}
