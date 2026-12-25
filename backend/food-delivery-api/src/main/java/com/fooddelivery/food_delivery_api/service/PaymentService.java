
package com.fooddelivery.food_delivery_api.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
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
import com.fooddelivery.food_delivery_api.entity.PaymentAttemptItem;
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
            @Value("${razorpay.key-id:}") String keyId,
            @Value("${razorpay.key-secret:}") String keySecret) {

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

    private void ensureRazorpayConfigured() {
        if (keyId == null || keyId.isBlank()
                || keySecret == null || keySecret.isBlank()) {
            throw new RuntimeException(
                    "Razorpay is not configured. Please contact the administrator.");
        }
    }

    @Transactional
    public CreatePaymentResponse createPaymentOrder(
            String email,
            String deliveryAddress) {

        ensureRazorpayConfigured();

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
                        item.getFoodItem().getName()
                                + " is currently unavailable");
            }

            if (item.getQuantity() <= 0
                    || item.getFoodItem().getPrice() < 0) {
                throw new RuntimeException(
                        "Invalid food quantity or price");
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

        // Save a snapshot of the cart at payment creation time.
        for (CartItem cartItem : cartItems) {
            PaymentAttemptItem snapshot = new PaymentAttemptItem();

            snapshot.setFoodItem(cartItem.getFoodItem());
            snapshot.setFoodName(cartItem.getFoodItem().getName());
            snapshot.setUnitPrice(cartItem.getFoodItem().getPrice());
            snapshot.setQuantity(cartItem.getQuantity());

            attempt.addItem(snapshot);
        }

        // Cascade saves the payment attempt and its snapshot items.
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

        ensureRazorpayConfigured();

        if (request == null
                || isBlank(request.getRazorpayOrderId())
                || isBlank(request.getRazorpayPaymentId())
                || isBlank(request.getRazorpaySignature())) {

            throw new RuntimeException(
                    "Payment verification details are incomplete");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PaymentAttempt attempt = paymentAttemptRepository
                .findByRazorpayOrderIdForUpdate(request.getRazorpayOrderId())
                .orElseThrow(() -> new RuntimeException("Payment order not found"));

        if (!attempt.getUser().getId().equals(user.getId())) {
            throw new RuntimeException(
                    "You are not authorized to verify this payment");
        }

        // Prevent duplicate order creation.
        if ("PAID".equals(attempt.getStatus())
                && attempt.getFoodOrder() != null) {

            return new VerifyPaymentResponse(
                    true,
                    "Payment was already verified",
                    new OrderResponse(attempt.getFoodOrder())
            );
        }

        if (!"CREATED".equals(attempt.getStatus())) {
            throw new RuntimeException(
                    "This payment attempt cannot be verified");
        }

        if (!verifySignature(
                attempt.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature())) {

            throw new RuntimeException(
                    "Invalid Razorpay payment signature");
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
            throw new RuntimeException(
                    "Razorpay payment details were not returned");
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
                || !attempt.getCurrency().equalsIgnoreCase(providerCurrency)
                || providerAmount != attempt.getAmountPaise()) {

            throw new RuntimeException(
                    "Razorpay payment is not captured or payment details do not match");
        }

        // Create the order from the saved checkout snapshot.
        Order order = paidOrderService.createPaidOrder(
                email,
                attempt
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

    @Transactional
    public void markPaymentFailed(
            String email,
            String razorpayOrderId,
            String razorpayPaymentId) {

        ensureRazorpayConfigured();

        if (isBlank(razorpayOrderId)
                || isBlank(razorpayPaymentId)) {

            throw new RuntimeException(
                    "Payment failure details are incomplete");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PaymentAttempt attempt = paymentAttemptRepository
                .findByRazorpayOrderIdForUpdate(razorpayOrderId)
                .orElseThrow(() -> new RuntimeException("Payment order not found"));

        if (!attempt.getUser().getId().equals(user.getId())) {
            throw new RuntimeException(
                    "You are not authorized to update this payment");
        }

        // Never overwrite a successful payment.
        if ("PAID".equals(attempt.getStatus())) {
            return;
        }

        // Make repeated failure notifications safe.
        if ("FAILED".equals(attempt.getStatus())) {
            return;
        }

        if (!"CREATED".equals(attempt.getStatus())) {
            throw new RuntimeException(
                    "This payment attempt cannot be updated");
        }

        Map<?, ?> paymentDetails;

        try {
            paymentDetails = restClient.get()
                    .uri("/payments/{paymentId}", razorpayPaymentId)
                    .headers(headers -> headers.setBasicAuth(keyId, keySecret))
                    .retrieve()
                    .body(Map.class);

        } catch (RestClientException ex) {
            throw new RuntimeException(
                    "Unable to confirm failed payment with Razorpay");
        }

        if (paymentDetails == null) {
            throw new RuntimeException(
                    "Razorpay payment details were not returned");
        }

        String providerOrderId =
                String.valueOf(paymentDetails.get("order_id"));

        String providerStatus =
                String.valueOf(paymentDetails.get("status"));

        String providerCurrency =
                String.valueOf(paymentDetails.get("currency"));

        long providerAmount = asLong(paymentDetails.get("amount"));

        if (!razorpayOrderId.equals(providerOrderId)
                || !"failed".equalsIgnoreCase(providerStatus)
                || !attempt.getCurrency().equalsIgnoreCase(providerCurrency)
                || providerAmount != attempt.getAmountPaise()) {

            throw new RuntimeException(
                    "Razorpay payment failure details could not be verified");
        }

        attempt.setRazorpayPaymentId(razorpayPaymentId);
        attempt.setStatus("FAILED");

        paymentAttemptRepository.save(attempt);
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

            String expectedSignature = bytesToHex(expectedBytes);

            return MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    suppliedSignature.getBytes(StandardCharsets.UTF_8)
            );

        } catch (Exception ex) {
            throw new RuntimeException(
                    "Unable to verify payment signature");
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
