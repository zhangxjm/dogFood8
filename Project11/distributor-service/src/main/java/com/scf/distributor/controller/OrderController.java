package com.scf.distributor.controller;

import com.scf.common.model.Result;
import com.scf.distributor.entity.Order;
import com.scf.distributor.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/order")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/save")
    public Result<Order> save(@RequestBody Order order) {
        return Result.ok(orderService.save(order));
    }

    @GetMapping("/{id}")
    public Result<Order> findById(@PathVariable Long id) {
        return orderService.findById(id)
                .map(Result::ok)
                .orElse(Result.fail("订单不存在"));
    }

    @GetMapping("/distributor/{distributorId}")
    public Result<List<Order>> findByDistributorId(@PathVariable Long distributorId) {
        return Result.ok(orderService.findByDistributorId(distributorId));
    }

    @GetMapping("/list")
    public Result<List<Order>> list(@RequestParam(required = false) Long distributorId) {
        if (distributorId != null) {
            return Result.ok(orderService.findByDistributorId(distributorId));
        }
        return Result.ok(orderService.findAll());
    }

    @PutMapping("/status")
    public Result<Order> updateStatus(@RequestParam Long id, @RequestParam String status) {
        Order order = orderService.updateStatus(id, status);
        if (order != null) {
            return Result.ok(order);
        }
        return Result.fail("订单不存在");
    }

    @PutMapping("/{id}/status")
    public Result<Order> updateOrderStatus(@PathVariable Long id, @RequestParam String status) {
        Order order = orderService.updateStatus(id, status);
        if (order != null) {
            return Result.ok(order);
        }
        return Result.fail("订单不存在");
    }
}
