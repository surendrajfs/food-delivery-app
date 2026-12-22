package com.fooddelivery.food_delivery_api.controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.CreatePaymentRequest;
import com.fooddelivery.food_delivery_api.dto.CreatePaymentResponse;
import com.fooddelivery.food_delivery_api.dto.VerifyPaymentRequest;
import com.fooddelivery.food_delivery_api.dto.VerifyPaymentResponse;
import com.fooddelivery.food_delivery_api.dto.FailedPaymentRequest;
import com.fooddelivery.food_delivery_api.service.PaymentService;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/create-order")
    public ResponseEntity<CreatePaymentResponse> createPaymentOrder(
            Principal principal,
            @RequestBody CreatePaymentRequest request) {

        CreatePaymentResponse response =
                paymentService.createPaymentOrder(
                        principal.getName(),
                        request.getDeliveryAddress()
                );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify")
    public ResponseEntity<VerifyPaymentResponse> verifyPayment(
            Principal principal,
            @RequestBody VerifyPaymentRequest request) {

        VerifyPaymentResponse response =
                paymentService.verifyPayment(
                        principal.getName(),
                        request
                );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/failed")
    public ResponseEntity<Void> markPaymentFailed(
            Principal principal,
            @RequestBody FailedPaymentRequest request) {

        paymentService.markPaymentFailed(
                principal.getName(),
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId()
        );

        return ResponseEntity.ok().build();
    }
}