
package com.fooddelivery.food_delivery_api.dto;

import java.time.LocalDateTime;

import com.fooddelivery.food_delivery_api.entity.Order;

public class OrderResponse {

    private Long id;
    private String deliveryAddress;
    private double totalAmount;
    private String status;
    private LocalDateTime orderDate;
    private String customerName;
    private String customerEmail;

    public OrderResponse(Order order) {
        this.id = order.getId();
        this.deliveryAddress = order.getDeliveryAddress();
        this.totalAmount = order.getTotalAmount();
        this.status = order.getStatus();
        this.orderDate = order.getOrderDate();
        this.customerName = order.getUser().getName();
        this.customerEmail = order.getUser().getEmail();
    }

    public Long getId() {
        return id;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }
}
