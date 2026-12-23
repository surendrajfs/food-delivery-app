
package com.fooddelivery.food_delivery_api.service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fooddelivery.food_delivery_api.dto.DeliveryLocationResponse;
import com.fooddelivery.food_delivery_api.dto.DeliveryLocationUpdateRequest;
import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.OrderRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
public class DeliveryLocationService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public DeliveryLocationService(
            UserRepository userRepository,
            OrderRepository orderRepository) {

        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    // ==========================================
    // DELIVERY PARTNER: UPDATE GPS LOCATION
    // ==========================================

    @Transactional
    public void updateLocation(
            String email,
            DeliveryLocationUpdateRequest request) {

        User partner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (!"DELIVERY_PARTNER".equalsIgnoreCase(partner.getRole())) {
            throw new RuntimeException(
                    "Only delivery partners can update GPS location");
        }

        if (request == null
                || request.getLatitude() == null
                || request.getLongitude() == null) {

            throw new RuntimeException(
                    "Latitude and longitude are required");
        }

        double latitude = request.getLatitude();
        double longitude = request.getLongitude();

        if (!Double.isFinite(latitude)
                || latitude < -90 || latitude > 90) {

            throw new RuntimeException("Invalid latitude");
        }

        if (!Double.isFinite(longitude)
                || longitude < -180 || longitude > 180) {

            throw new RuntimeException("Invalid longitude");
        }

        partner.setLatitude(latitude);
        partner.setLongitude(longitude);
        partner.setLocationUpdatedAt(LocalDateTime.now());

        userRepository.save(partner);
    }

    // ==========================================
    // CUSTOMER: GET ASSIGNED PARTNER LOCATION
    // ==========================================

    @Transactional(readOnly = true)
    public DeliveryLocationResponse getOrderDeliveryLocation(
            String email,
            Long orderId) {

        User customer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (!"CUSTOMER".equalsIgnoreCase(customer.getRole())) {
            throw new RuntimeException(
                    "Only customers can view delivery location");
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        if (!order.getUser().getId().equals(customer.getId())) {
            throw new RuntimeException(
                    "You are not authorized to view this order's location");
        }

        if ("DELIVERED".equalsIgnoreCase(order.getStatus())
                || "CANCELLED".equalsIgnoreCase(order.getStatus())) {

            throw new RuntimeException(
                    "Live delivery location is unavailable for this order");
        }

        User partner = order.getDeliveryPartner();

        if (partner == null) {
            throw new RuntimeException(
                    "No delivery partner has been assigned to this order");
        }

        return new DeliveryLocationResponse(
                partner.getName(),
                partner.getLatitude(),
                partner.getLongitude(),
                partner.getLocationUpdatedAt()
        );
    }
}
