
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

    // ==========================================
    // GET DELIVERY PARTNER ORDERS
    // ==========================================

    @GetMapping("/orders")
    public ResponseEntity<List<DeliveryOrderResponse>> getMyAssignedOrders(
            Principal principal) {

        return ResponseEntity.ok(
                orderService.getDeliveryPartnerOrders(principal.getName())
        );
    }

    // ==========================================
    // ACCEPT DELIVERY ASSIGNMENT
    // ==========================================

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

    // ==========================================
    // REJECT DELIVERY ASSIGNMENT
    // ==========================================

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

    // ==========================================
    // MARK ORDER AS PICKED UP
    // ==========================================

    @PutMapping("/orders/{orderId}/pickup")
    public ResponseEntity<DeliveryOrderResponse> markPickedUp(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.markOrderPickedUp(
                        principal.getName(),
                        orderId
                )
        );
    }

    // ==========================================
    // MARK ORDER AS OUT FOR DELIVERY
    // ==========================================

    @PutMapping("/orders/{orderId}/out-for-delivery")
    public ResponseEntity<DeliveryOrderResponse> markOutForDelivery(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.markOrderOutForDelivery(
                        principal.getName(),
                        orderId
                )
        );
    }

    // ==========================================
    // MARK ORDER AS DELIVERED
    // ==========================================

    @PutMapping("/orders/{orderId}/delivered")
    public ResponseEntity<DeliveryOrderResponse> markDelivered(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.markOrderDelivered(
                        principal.getName(),
                        orderId
                )
        );
    }
}
