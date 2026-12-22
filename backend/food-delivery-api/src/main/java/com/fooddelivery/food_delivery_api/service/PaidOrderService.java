
package com.fooddelivery.food_delivery_api.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fooddelivery.food_delivery_api.entity.CartItem;
import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.OrderItem;
import com.fooddelivery.food_delivery_api.entity.PaymentAttempt;
import com.fooddelivery.food_delivery_api.entity.PaymentAttemptItem;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.CartItemRepository;
import com.fooddelivery.food_delivery_api.repository.OrderItemRepository;
import com.fooddelivery.food_delivery_api.repository.OrderRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
public class PaidOrderService {

    private final UserRepository userRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    public PaidOrderService(
            UserRepository userRepository,
            CartItemRepository cartItemRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository) {

        this.userRepository = userRepository;
        this.cartItemRepository = cartItemRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    @Transactional
    public Order createPaidOrder(String email, PaymentAttempt attempt) {

        if (attempt == null) {
            throw new RuntimeException("Payment attempt not found");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (attempt.getUser() == null
                || !attempt.getUser().getId().equals(user.getId())) {
            throw new RuntimeException(
                    "You are not authorized to create this paid order");
        }

        List<PaymentAttemptItem> snapshotItems = attempt.getItems();

        if (snapshotItems == null || snapshotItems.isEmpty()) {
            throw new RuntimeException(
                    "Payment snapshot is empty. Please contact support.");
        }

        // Recalculate the amount from the original checkout snapshot.
        BigDecimal total = BigDecimal.ZERO;

        for (PaymentAttemptItem snapshot : snapshotItems) {

            if (snapshot.getFoodItem() == null
                    || snapshot.getQuantity() <= 0
                    || !Double.isFinite(snapshot.getUnitPrice())
                    || snapshot.getUnitPrice() < 0) {

                throw new RuntimeException(
                        "Invalid item in payment snapshot");
            }

            BigDecimal lineTotal = BigDecimal.valueOf(snapshot.getUnitPrice())
                    .multiply(BigDecimal.valueOf(snapshot.getQuantity()));

            total = total.add(lineTotal);
        }

        long snapshotAmountPaise = total
                .setScale(2, RoundingMode.HALF_UP)
                .movePointRight(2)
                .longValueExact();

        if (snapshotAmountPaise != attempt.getAmountPaise()) {
            throw new RuntimeException(
                    "Payment snapshot amount does not match the paid amount");
        }

        // Create the order using the original payment snapshot.
        Order order = new Order();
        order.setUser(user);
        order.setDeliveryAddress(attempt.getDeliveryAddress());
        order.setTotalAmount(
                BigDecimal.valueOf(attempt.getAmountPaise(), 2).doubleValue());
        order.setStatus("PENDING");
        order.setDeliveryAssignmentStatus("NOT_ASSIGNED");
        order.setOrderDate(LocalDateTime.now());

        order = orderRepository.save(order);

        // Create order items from the saved snapshot, not the live cart.
        for (PaymentAttemptItem snapshot : snapshotItems) {

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setFoodItem(snapshot.getFoodItem());
            orderItem.setQuantity(snapshot.getQuantity());
            orderItem.setPrice(snapshot.getUnitPrice());

            orderItemRepository.save(orderItem);
        }

        // Remove only cart lines that still match the original snapshot.
        // New or modified cart quantities are preserved.
        List<CartItem> currentCartItems = cartItemRepository.findByUser(user);

        for (CartItem cartItem : currentCartItems) {

            for (PaymentAttemptItem snapshot : snapshotItems) {

                if (cartItem.getFoodItem().getId()
                            .equals(snapshot.getFoodItem().getId())
                        && cartItem.getQuantity() == snapshot.getQuantity()) {

                    cartItemRepository.deleteByUserAndFoodItem(
                            user, cartItem.getFoodItem());
                    break;
                }
            }
        }

        return order;
    }
}
