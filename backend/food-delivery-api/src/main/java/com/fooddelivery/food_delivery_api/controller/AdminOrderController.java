package com.fooddelivery.food_delivery_api.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fooddelivery.food_delivery_api.dto.AdminOrderResponse;
import com.fooddelivery.food_delivery_api.dto.DeliveryPartnerOptionResponse;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.UserRepository;
import com.fooddelivery.food_delivery_api.service.OrderService;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    public AdminOrderController(
            OrderService orderService,
            UserRepository userRepository) {
        this.orderService = orderService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<AdminOrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrdersForAdmin());
    }

    @GetMapping("/delivery-partners")
    public ResponseEntity<List<DeliveryPartnerOptionResponse>> getDeliveryPartners() {

        List<DeliveryPartnerOptionResponse> partners =
                userRepository.findByRole("DELIVERY_PARTNER")
                        .stream()
                        .map(user -> new DeliveryPartnerOptionResponse(
                                user.getId(),
                                user.getName(),
                                user.getEmail(),
                                user.getPhone()))
                        .toList();

        return ResponseEntity.ok(partners);
    }

    @PutMapping("/{orderId}/assign")
    public ResponseEntity<AdminOrderResponse> assignDeliveryPartner(
            @PathVariable Long orderId,
            @RequestBody AssignDeliveryPartnerRequest request) {

        AdminOrderResponse response = orderService.assignDeliveryPartner(
                orderId,
                request.getDeliveryPartnerId());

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