package com.fooddelivery.food_delivery_api.dto;

public class OrderStatusRequest {

    private String status;

    public OrderStatusRequest() {
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}