package com.fooddelivery.food_delivery_api.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.OrderItem;

public class AdminOrderResponse {

    private Long id;

    private String customerName;
    private String customerEmail;
    private String customerPhone;

    private String deliveryAddress;

    private double totalAmount;

    private String status;
    private LocalDateTime orderDate;

    private List<OrderItemResponse> items;

    private Long deliveryPartnerId;
    private String deliveryPartnerName;
    private String deliveryPartnerEmail;
    private String deliveryAssignmentStatus;

    public AdminOrderResponse(Order order, List<OrderItem> orderItems) {

        this.id = order.getId();

        this.customerName = order.getUser().getName();
        this.customerEmail = order.getUser().getEmail();
        this.customerPhone = order.getUser().getPhone();

        this.deliveryAddress = order.getDeliveryAddress();

        this.totalAmount = order.getTotalAmount();

        this.status = order.getStatus();
        this.orderDate = order.getOrderDate();

        this.items = orderItems.stream()
                .map(OrderItemResponse::new)
                .collect(Collectors.toList());

        this.deliveryAssignmentStatus = order.getDeliveryAssignmentStatus();

        if (order.getDeliveryPartner() != null) {
            this.deliveryPartnerId = order.getDeliveryPartner().getId();
            this.deliveryPartnerName = order.getDeliveryPartner().getName();
            this.deliveryPartnerEmail = order.getDeliveryPartner().getEmail();
        }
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

    public String getStatus() {
        return status;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }

    public List<OrderItemResponse> getItems() {
        return items;
    }

    public Long getDeliveryPartnerId() {
        return deliveryPartnerId;
    }

    public String getDeliveryPartnerName() {
        return deliveryPartnerName;
    }

    public String getDeliveryPartnerEmail() {
        return deliveryPartnerEmail;
    }

    public String getDeliveryAssignmentStatus() {
        return deliveryAssignmentStatus;
    }
}