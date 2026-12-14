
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
}
