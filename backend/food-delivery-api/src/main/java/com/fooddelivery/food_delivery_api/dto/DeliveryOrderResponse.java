package com.fooddelivery.food_delivery_api.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

import java.util.stream.Collectors;

import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.OrderItem;

public class DeliveryOrderResponse {

    private Long id;

    private String customerName;
    private String customerEmail;
    private String customerPhone;

    private String deliveryAddress;

    private double totalAmount;

    private String orderStatus;
    private String assignmentStatus;

    private LocalDateTime orderDate;

    private List<String> restaurantNames;
    private List<OrderItemResponse> items;

    public DeliveryOrderResponse(Order order, List<OrderItem> orderItems) {

        this.id = order.getId();

        this.customerName = order.getUser().getName();
        this.customerEmail = order.getUser().getEmail();
        this.customerPhone = order.getUser().getPhone();

        this.deliveryAddress = order.getDeliveryAddress();

        this.totalAmount = order.getTotalAmount();

        this.orderStatus = order.getStatus();
        this.assignmentStatus = order.getDeliveryAssignmentStatus();

        this.orderDate = order.getOrderDate();

        this.restaurantNames = orderItems.stream()
                .map(item -> item.getFoodItem().getRestaurant().getName())
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.toList());

        this.items = orderItems.stream()
                .map(OrderItemResponse::new)
                .collect(Collectors.toList());
    }

    public Long getId() {
        return id;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public String getOrderStatus() {
        return orderStatus;
    }

    public String getAssignmentStatus() {
        return assignmentStatus;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }

    public List<String> getRestaurantNames() {
        return restaurantNames;
    }

    public List<OrderItemResponse> getItems() {
        return items;
    }
}