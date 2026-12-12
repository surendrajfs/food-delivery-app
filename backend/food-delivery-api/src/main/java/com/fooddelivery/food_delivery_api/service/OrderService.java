
package com.fooddelivery.food_delivery_api.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fooddelivery.food_delivery_api.entity.CartItem;
import com.fooddelivery.food_delivery_api.entity.FoodItem;
import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.OrderItem;
import com.fooddelivery.food_delivery_api.entity.User;

import com.fooddelivery.food_delivery_api.repository.OrderItemRepository;
import com.fooddelivery.food_delivery_api.repository.CartItemRepository;
import com.fooddelivery.food_delivery_api.repository.OrderRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;


import com.fooddelivery.food_delivery_api.dto.OrderDetailsResponse;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;

    // Constructor injection
    public OrderService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            CartItemRepository cartItemRepository,
            UserRepository userRepository) {

        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Order placeOrder(String email, String deliveryAddress) {

        // 1. Find customer
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Get cart items
        List<CartItem> cartItems = cartItemRepository.findByUser(user);

        // 3. Check empty cart
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Your cart is empty");
        }

        // 4. Validate address
        if (deliveryAddress == null || deliveryAddress.isBlank()) {
            throw new RuntimeException("Delivery address is required");
        }

        // 5. Calculate total
        double totalAmount = 0;

        for (CartItem cartItem : cartItems) {

            FoodItem food = cartItem.getFoodItem();

            if (!food.isAvailable()) {
                throw new RuntimeException(
                        food.getName() + " is currently unavailable");
            }

            if (cartItem.getQuantity() <= 0 || food.getPrice() < 0) {
                throw new RuntimeException("Invalid food quantity or price");
            }

            totalAmount += food.getPrice() * cartItem.getQuantity();
        }

        // 6. Create order
        Order order = new Order();

        order.setUser(user);
        order.setDeliveryAddress(deliveryAddress);
        order.setTotalAmount(totalAmount);
        order.setStatus("PENDING");
        order.setOrderDate(LocalDateTime.now());

        // 7. Save order
        order = orderRepository.save(order);

        // 8. Save order items
        for (CartItem cartItem : cartItems) {

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setFoodItem(cartItem.getFoodItem());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getFoodItem().getPrice());

            orderItemRepository.save(orderItem);
        }

        // 9. Clear cart
        cartItemRepository.deleteByUser(user);

        // 10. Return order
        return order;
    }
    @Transactional(readOnly = true)
    public List<Order> getMyOrders(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return orderRepository.findByUserOrderByOrderDateDesc(user);
    }

@Transactional(readOnly = true)
public OrderDetailsResponse getOrderDetails(String email, Long orderId) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

    Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));

    if (!order.getUser().getId().equals(user.getId())) {
        throw new RuntimeException("You are not authorized to view this order");
    }

    List<OrderItem> items = orderItemRepository.findByOrder_Id(orderId);

    return new OrderDetailsResponse(order, items);
}
@Transactional
public Order updateOrderStatus(Long orderId, String status) {

    // 1. Validate status
    if (status == null || status.isBlank()) {
        throw new RuntimeException("Order status is required");
    }

    String newStatus = status.trim().toUpperCase();

    // 2. Allow only valid statuses
    List<String> allowedStatuses = List.of(
            "PENDING",
            "CONFIRMED",
            "PREPARING",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "CANCELLED"
    );

    if (!allowedStatuses.contains(newStatus)) {
        throw new RuntimeException("Invalid order status");
    }

    // 3. Find order
    Order order = orderRepository.findById(orderId)
            .orElseThrow(() ->
                    new RuntimeException("Order not found"));

    // 4. Update status
    order.setStatus(newStatus);

    // 5. Save updated order
    return orderRepository.save(order);
}

}
