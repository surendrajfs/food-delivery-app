
package com.fooddelivery.food_delivery_api.dto;

import com.fooddelivery.food_delivery_api.entity.OrderItem;

public class OrderItemResponse {

    private Long id;
    private String foodName;
    private int quantity;
    private double price;
    private double subtotal;

    public OrderItemResponse(OrderItem item) {
        this.id = item.getId();
        this.foodName = item.getFoodItem().getName();
        this.quantity = item.getQuantity();
        this.price = item.getPrice();
        this.subtotal = item.getPrice() * item.getQuantity();
    }

    public Long getId() {
        return id;
    }

    public String getFoodName() {
        return foodName;
    }

    public int getQuantity() {
        return quantity;
    }

    public double getPrice() {
        return price;
    }

    public double getSubtotal() {
        return subtotal;
    }
}
