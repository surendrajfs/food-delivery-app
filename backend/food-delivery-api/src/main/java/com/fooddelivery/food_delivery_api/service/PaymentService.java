
package com.fooddelivery.food_delivery_api.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.fooddelivery.food_delivery_api.dto.CreatePaymentResponse;
import com.fooddelivery.food_delivery_api.dto.VerifyPaymentRequest;
import com.fooddelivery.food_delivery_api.dto.VerifyPaymentResponse;
import com.fooddelivery.food_delivery_api.dto.OrderResponse;
import com.fooddelivery.food_delivery_api.entity.CartItem;
import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.PaymentAttempt;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.CartItemRepository;
import com.fooddelivery.food_delivery_api.repository.PaymentAttemptRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
public class PaymentService {

    private static final String RAZORPAY_API =
            "https://api.razorpay.com/v1";

    private final RestClient restClient;
    private final UserRepository userRepository;
    private final CartItemRepository cartItemRepository;
    private final PaymentAttemptRepository paymentAttemptRepository;
    private final PaidOrderService paidOrderService;

    private final String keyId;
    private final String keySecret;

    public PaymentService(
            RestClient.Builder restClientBuilder,
            UserRepository userRepository,
            CartItemRepository cartItemRepository,
            PaymentAttemptRepository paymentAttemptRepository,
            PaidOrderService paidOrderService,
            @Value("${razorpay.key-id}") String keyId,
            @Value("${razorpay.key-secret}") String keySecret) {

        this.restClient = restClientBuilder
                .baseUrl(RAZORPAY_API)
                .build();

        this.userRepository = userRepository;
        this.cartItemRepository = cartItemRepository;
        this.paymentAttemptRepository = paymentAttemptRepository;
        this.paidOrderService = paidOrderService;
        this.keyId = keyId;
        this.keySecret = keySecret;
    }

    @Transactional
    public CreatePaymentResponse createPaymentOrder(
            String email,
            String deliveryAddress) {

        if (deliveryAddress == null || deliveryAddress.isBlank()) {
            throw new RuntimeException("Delivery address is required");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        var cartItems = cartItemRepository.findByUser(user);

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Your cart is empty");
        }

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem item : cartItems) {
            if (!item.getFoodItem().isAvailable()) {
                throw new RuntimeException(
                        item.getFoodItem().getName() + " is currently unavailable");
            }

            if (item.getQuantity() <= 0 || item.getFoodItem().getPrice() < 0) {
                throw new RuntimeException("Invalid food quantity or price");
            }

            total = total.add(
                    BigDecimal.valueOf(item.getFoodItem().getPrice())
                            .multiply(BigDecimal.valueOf(item.getQuantity()))
            );
        }

        long amountPaise = total
                .setScale(2, RoundingMode.HALF_UP)
                .movePointRight(2)
                .longValueExact();

        if (amountPaise <= 0) {
            throw new RuntimeException("Invalid payment amount");
        }

        Map<String, Object> razorpayRequest = new HashMap<>();
        razorpayRequest.put("amount", amountPaise);
        razorpayRequest.put("currency", "INR");
        razorpayRequest.put(
                "receipt",
                "foodie_" + user.getId() + "_" + System.currentTimeMillis()
        );

        Map<?, ?> razorpayResponse;

        try {
            razorpayResponse = restClient.post()
                    .uri("/orders")
                    .headers(headers -> headers.setBasicAuth(keyId, keySecret))
                    .body(razorpayRequest)
                    .retrieve()
                    .body(Map.class);
        } catch (RestClientException ex) {
            throw new RuntimeException(
                    "Unable to create Razorpay payment order. Please try again.");
        }

        if (razorpayResponse == null
                || razorpayResponse.get("id") == null) {
            throw new RuntimeException(
                    "Razorpay did not return a valid payment order");
        }

        String razorpayOrderId =
                razorpayResponse.get("id").toString();

        PaymentAttempt attempt = new PaymentAttempt();
        attempt.setUser(user);
        attempt.setRazorpayOrderId(razorpayOrderId);
        attempt.setAmountPaise(amountPaise);
        attempt.setCurrency("INR");
        attempt.setStatus("CREATED");
        attempt.setDeliveryAddress(deliveryAddress.trim());

        paymentAttemptRepository.save(attempt);

        return new CreatePaymentResponse(
                keyId,
                razorpayOrderId,
                amountPaise,
                "INR",
                user.getName(),
                user.getEmail()
        );
    }

    @Transactional
    public VerifyPaymentResponse verifyPayment(
            String email,
            VerifyPaymentRequest request) {

        if (request == null
                || isBlank(request.getRazorpayOrderId())
                || isBlank(request.getRazorpayPaymentId())
                || isBlank(request.getRazorpaySignature())) {
            throw new RuntimeException("Payment verification details are incomplete");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PaymentAttempt attempt = paymentAttemptRepository
                .findByRazorpayOrderIdForUpdate(request.getRazorpayOrderId())
                .orElseThrow(() -> new RuntimeException("Payment order not found"));

        if (!attempt.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized to verify this payment");
        }

        // A repeated verification request must not create another order.
        if ("PAID".equals(attempt.getStatus())
                && attempt.getFoodOrder() != null) {

            return new VerifyPaymentResponse(
                    true,
                    "Payment was already verified",
                    new OrderResponse(attempt.getFoodOrder())
            );
        }

        if (!"CREATED".equals(attempt.getStatus())) {
            throw new RuntimeException("This payment attempt cannot be verified");
        }

        if (!verifySignature(
                attempt.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature())) {
            throw new RuntimeException("Invalid Razorpay payment signature");
        }

        Map<?, ?> paymentDetails;

        try {
            paymentDetails = restClient.get()
                    .uri("/payments/{paymentId}",
                            request.getRazorpayPaymentId())
                    .headers(headers -> headers.setBasicAuth(keyId, keySecret))
                    .retrieve()
                    .body(Map.class);
        } catch (RestClientException ex) {
            throw new RuntimeException(
                    "Unable to confirm payment with Razorpay. Please retry.");
        }

        if (paymentDetails == null) {
            throw new RuntimeException("Razorpay payment details were not returned");
        }

        String providerOrderId =
                String.valueOf(paymentDetails.get("order_id"));
        String providerStatus =
                String.valueOf(paymentDetails.get("status"));
        String providerCurrency =
                String.valueOf(paymentDetails.get("currency"));

        long providerAmount = asLong(paymentDetails.get("amount"));

        if (!attempt.getRazorpayOrderId().equals(providerOrderId)
                || !"captured".equalsIgnoreCase(providerStatus)
                || !"INR".equalsIgnoreCase(providerCurrency)
                || providerAmount != attempt.getAmountPaise()) {
            throw new RuntimeException(
                    "Razorpay payment is not captured or payment details do not match");
        }

        Order order = paidOrderService.createPaidOrder(
                email,
                attempt.getDeliveryAddress(),
                attempt.getAmountPaise()
        );

        attempt.setRazorpayPaymentId(request.getRazorpayPaymentId());
        attempt.setStatus("PAID");
        attempt.setFoodOrder(order);

        paymentAttemptRepository.save(attempt);

        return new VerifyPaymentResponse(
                true,
                "Payment verified and order placed successfully",
                new OrderResponse(order)
        );
    }

    private boolean verifySignature(
            String orderId,
            String paymentId,
            String suppliedSignature) {

        try {
            String payload = orderId + "|" + paymentId;

            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(
                    keySecret.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            );

            mac.init(secretKey);

            byte[] expectedBytes = mac.doFinal(
                    payload.getBytes(StandardCharsets.UTF_8)
            );

            String expectedSignature =
                    bytesToHex(expectedBytes);

            return MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    suppliedSignature.getBytes(StandardCharsets.UTF_8)
            );

        } catch (Exception ex) {
            throw new RuntimeException("Unable to verify payment signature");
        }
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder result = new StringBuilder();

        for (byte value : bytes) {
            result.append(String.format("%02x", value));
        }

        return result.toString();
    }

    private long asLong(Object value) {
        if (value == null) {
            return -1;
        }

        if (value instanceof Number number) {
            return number.longValue();
        }

        try {
            return Long.parseLong(value.toString());
        } catch (NumberFormatException ex) {
            return -1;
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
