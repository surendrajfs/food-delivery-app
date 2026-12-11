
package com.fooddelivery.food_delivery_api.controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.OrderResponse;
import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.service.OrderService;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/place")
    public ResponseEntity<OrderResponse> placeOrder(
            Principal principal,
            @RequestBody OrderRequest request) {

        Order order = orderService.placeOrder(
                principal.getName(),
                request.getDeliveryAddress()
        );

        return ResponseEntity.ok(new OrderResponse(order));
    }

    public static class OrderRequest {

        private String deliveryAddress;

        public String getDeliveryAddress() {
            return deliveryAddress;
        }

        public void setDeliveryAddress(String deliveryAddress) {
            this.deliveryAddress = deliveryAddress;
        }
    }
}
