package com.fooddelivery.food_delivery_api.dto;

public class AvailabilityResponse {

    private boolean available;

    private String message;

    public AvailabilityResponse(
            boolean available,
            String message) {

        this.available = available;
        this.message = message;
    }

    public boolean isAvailable() {
        return available;
    }

    public String getMessage() {
        return message;
    }
}