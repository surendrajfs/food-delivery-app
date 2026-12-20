
package com.fooddelivery.food_delivery_api.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fooddelivery.food_delivery_api.entity.CartItem;
import com.fooddelivery.food_delivery_api.entity.FoodItem;
import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.OrderItem;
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
    public Order createPaidOrder(
            String email,
            String deliveryAddress,
            long paidAmountPaise) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (deliveryAddress == null || deliveryAddress.isBlank()) {
            throw new RuntimeException("Delivery address is required");
        }

        List<CartItem> cartItems = cartItemRepository.findByUser(user);

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Your cart is empty");
        }

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {
            FoodItem food = cartItem.getFoodItem();

            if (!food.isAvailable()) {
                throw new RuntimeException(
                        food.getName() + " is currently unavailable");
            }

            if (cartItem.getQuantity() <= 0 || food.getPrice() < 0) {
                throw new RuntimeException("Invalid food quantity or price");
            }

            BigDecimal lineTotal = BigDecimal.valueOf(food.getPrice())
                    .multiply(BigDecimal.valueOf(cartItem.getQuantity()));

            total = total.add(lineTotal);
        }

        long currentCartAmountPaise = total
                .setScale(2, RoundingMode.HALF_UP)
                .movePointRight(2)
                .longValueExact();

        if (currentCartAmountPaise != paidAmountPaise) {
            throw new RuntimeException(
                    "Your cart total has changed. Please contact support before retrying.");
        }

        Order order = new Order();
        order.setUser(user);
        order.setDeliveryAddress(deliveryAddress.trim());
        order.setTotalAmount(
                BigDecimal.valueOf(paidAmountPaise, 2).doubleValue());
        order.setStatus("PENDING");
        order.setDeliveryAssignmentStatus("NOT_ASSIGNED");
        order.setOrderDate(LocalDateTime.now());

        order = orderRepository.save(order);

        for (CartItem cartItem : cartItems) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setFoodItem(cartItem.getFoodItem());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getFoodItem().getPrice());

            orderItemRepository.save(orderItem);
        }

        cartItemRepository.deleteByUser(user);

        return order;
    }
}
