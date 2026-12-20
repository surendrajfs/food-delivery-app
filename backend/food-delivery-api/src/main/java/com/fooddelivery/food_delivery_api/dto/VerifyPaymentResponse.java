
package com.fooddelivery.food_delivery_api.dto;

public class VerifyPaymentResponse {

    private boolean verified;
    private String message;
    private OrderResponse order;

    public VerifyPaymentResponse(
            boolean verified,
            String message,
            OrderResponse order) {

        this.verified = verified;
        this.message = message;
        this.order = order;
    }

    public boolean isVerified() {
        return verified;
    }

    public String getMessage() {
        return message;
    }

    public OrderResponse getOrder() {
        return order;
    }
}
