package com.fooddelivery.food_delivery_api.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.DeliveryOrderResponse;
import com.fooddelivery.food_delivery_api.service.OrderService;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryPartnerController {

    private final OrderService orderService;

    public DeliveryPartnerController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/orders")
    public ResponseEntity<List<DeliveryOrderResponse>> getMyAssignedOrders(
            Principal principal) {

        return ResponseEntity.ok(
                orderService.getDeliveryPartnerOrders(principal.getName())
        );
    }

    @PutMapping("/orders/{orderId}/accept")
    public ResponseEntity<DeliveryOrderResponse> acceptAssignment(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.acceptDeliveryAssignment(
                        principal.getName(),
                        orderId
                )
        );
    }

    @PutMapping("/orders/{orderId}/reject")
    public ResponseEntity<DeliveryOrderResponse> rejectAssignment(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.rejectDeliveryAssignment(
                        principal.getName(),
                        orderId
                )
        );
    }
}