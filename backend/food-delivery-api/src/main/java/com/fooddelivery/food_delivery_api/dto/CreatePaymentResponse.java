
package com.fooddelivery.food_delivery_api.dto;

public class CreatePaymentResponse {

    private String keyId;
    private String razorpayOrderId;
    private long amount;
    private String currency;
    private String customerName;
    private String customerEmail;

    public CreatePaymentResponse(
            String keyId,
            String razorpayOrderId,
            long amount,
            String currency,
            String customerName,
            String customerEmail) {

        this.keyId = keyId;
        this.razorpayOrderId = razorpayOrderId;
        this.amount = amount;
        this.currency = currency;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
    }

    public String getKeyId() {
        return keyId;
    }

    public String getRazorpayOrderId() {
        return razorpayOrderId;
    }

    public long getAmount() {
        return amount;
    }

    public String getCurrency() {
        return currency;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }
}
