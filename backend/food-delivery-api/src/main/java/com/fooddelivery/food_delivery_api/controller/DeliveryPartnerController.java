
package com.fooddelivery.food_delivery_api.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.AvailabilityResponse;
import com.fooddelivery.food_delivery_api.dto.AvailabilityUpdateRequest;
import com.fooddelivery.food_delivery_api.dto.DeliveryLocationUpdateRequest;
import com.fooddelivery.food_delivery_api.dto.DeliveryOrderResponse;
import com.fooddelivery.food_delivery_api.dto.UserProfileResponse;

import com.fooddelivery.food_delivery_api.service.DeliveryLocationService;
import com.fooddelivery.food_delivery_api.service.OrderService;
import com.fooddelivery.food_delivery_api.service.UserService;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryPartnerController {

    private final OrderService orderService;
    private final UserService userService;
    private final DeliveryLocationService deliveryLocationService;

    public DeliveryPartnerController(
            OrderService orderService,
            UserService userService,
            DeliveryLocationService deliveryLocationService) {

        this.orderService = orderService;
        this.userService = userService;
        this.deliveryLocationService = deliveryLocationService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getProfile(
            Principal principal) {

        return ResponseEntity.ok(
                userService.getDeliveryPartnerProfile(principal.getName()));
    }

    @GetMapping("/availability")
    public ResponseEntity<AvailabilityResponse> getAvailability(
            Principal principal) {

        return ResponseEntity.ok(
                orderService.getDeliveryPartnerAvailability(principal.getName()));
    }

    @PutMapping("/availability")
    public ResponseEntity<AvailabilityResponse> updateAvailability(
            Principal principal,
            @RequestBody AvailabilityUpdateRequest request) {

        boolean available =
                userService.updateDeliveryPartnerAvailability(
                        principal.getName(),
                        request.getAvailable());

        String message = available
                ? "You are now available for delivery assignments"
                : "You are now unavailable for delivery assignments";

        return ResponseEntity.ok(
                new AvailabilityResponse(available, message));
    }

    // ==========================================
    // DAY 37: UPDATE DELIVERY PARTNER GPS
    // ==========================================

    @PutMapping("/location")
    public ResponseEntity<String> updateLocation(
            Principal principal,
            @RequestBody DeliveryLocationUpdateRequest request) {

        deliveryLocationService.updateLocation(
                principal.getName(),
                request);

        return ResponseEntity.ok(
                "Delivery location updated successfully");
    }

    @GetMapping("/orders")
    public ResponseEntity<List<DeliveryOrderResponse>> getMyAssignedOrders(
            Principal principal) {

        return ResponseEntity.ok(
                orderService.getDeliveryPartnerOrders(principal.getName()));
    }

    @PutMapping("/orders/{orderId}/accept")
    public ResponseEntity<DeliveryOrderResponse> acceptAssignment(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.acceptDeliveryAssignment(
                        principal.getName(), orderId));
    }

    @PutMapping("/orders/{orderId}/reject")
    public ResponseEntity<DeliveryOrderResponse> rejectAssignment(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.rejectDeliveryAssignment(
                        principal.getName(), orderId));
    }

    @PutMapping("/orders/{orderId}/pickup")
    public ResponseEntity<DeliveryOrderResponse> markPickedUp(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.markOrderPickedUp(
                        principal.getName(), orderId));
    }

    @PutMapping("/orders/{orderId}/out-for-delivery")
    public ResponseEntity<DeliveryOrderResponse> markOutForDelivery(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.markOrderOutForDelivery(
                        principal.getName(), orderId));
    }

    @PutMapping("/orders/{orderId}/delivered")
    public ResponseEntity<DeliveryOrderResponse> markDelivered(
            Principal principal,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.markOrderDelivered(
                        principal.getName(), orderId));
    }
}
