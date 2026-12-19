package com.fooddelivery.food_delivery_api.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.AdminOrderResponse;
import com.fooddelivery.food_delivery_api.service.OrderService;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<List<AdminOrderResponse>> getAllOrders() {

        return ResponseEntity.ok(
                orderService.getAllOrdersForAdmin()
        );
    }

    @PutMapping("/{orderId}/assign")
    public ResponseEntity<AdminOrderResponse> assignDeliveryPartner(
            @PathVariable Long orderId,
            @RequestBody AssignDeliveryPartnerRequest request) {

        AdminOrderResponse response = orderService.assignDeliveryPartner(
                orderId,
                request.getDeliveryPartnerId()
        );

        return ResponseEntity.ok(response);
    }

    public static class AssignDeliveryPartnerRequest {

        private Long deliveryPartnerId;

        public Long getDeliveryPartnerId() {
            return deliveryPartnerId;
        }

        public void setDeliveryPartnerId(Long deliveryPartnerId) {
            this.deliveryPartnerId = deliveryPartnerId;
        }
    }
}