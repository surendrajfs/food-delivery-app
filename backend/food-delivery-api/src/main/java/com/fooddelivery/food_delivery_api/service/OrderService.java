package com.fooddelivery.food_delivery_api.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fooddelivery.food_delivery_api.dto.AdminOrderResponse;
import com.fooddelivery.food_delivery_api.dto.AvailabilityResponse;
import com.fooddelivery.food_delivery_api.dto.DeliveryOrderResponse;
import com.fooddelivery.food_delivery_api.dto.OrderDetailsResponse;

import com.fooddelivery.food_delivery_api.entity.CartItem;
import com.fooddelivery.food_delivery_api.entity.FoodItem;
import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.OrderItem;
import com.fooddelivery.food_delivery_api.entity.User;

import com.fooddelivery.food_delivery_api.repository.OrderItemRepository;
import com.fooddelivery.food_delivery_api.repository.CartItemRepository;
import com.fooddelivery.food_delivery_api.repository.OrderRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;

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

    // ==========================================
    // CUSTOMER ORDER OPERATIONS
    // ==========================================

    @Transactional
    public Order placeOrder(String email, String deliveryAddress) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<CartItem> cartItems = cartItemRepository.findByUser(user);

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Your cart is empty");
        }

        if (deliveryAddress == null || deliveryAddress.isBlank()) {
            throw new RuntimeException("Delivery address is required");
        }

        double totalAmount = 0;

        for (CartItem cartItem : cartItems) {

            FoodItem food = cartItem.getFoodItem();

            if (!food.isAvailable()) {
                throw new RuntimeException(
                        food.getName() + " is currently unavailable");
            }

            if (cartItem.getQuantity() <= 0 || food.getPrice() < 0) {
                throw new RuntimeException(
                        "Invalid food quantity or price");
            }

            totalAmount += food.getPrice() * cartItem.getQuantity();
        }

        Order order = new Order();

        order.setUser(user);
        order.setDeliveryAddress(deliveryAddress);
        order.setTotalAmount(totalAmount);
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

    @Transactional(readOnly = true)
    public List<Order> getMyOrders(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return orderRepository.findByUserOrderByOrderDateDesc(user);
    }

    @Transactional(readOnly = true)
    public OrderDetailsResponse getOrderDetails(
            String email,
            Long orderId) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException(
                    "You are not authorized to view this order");
        }

        List<OrderItem> items =
                orderItemRepository.findByOrder_Id(orderId);

        return new OrderDetailsResponse(order, items);
    }

    // ==========================================
    // ADMIN ORDER OPERATIONS
    // ==========================================

    @Transactional
    public Order updateOrderStatus(Long orderId, String status) {

        if (status == null || status.isBlank()) {
            throw new RuntimeException("Order status is required");
        }

        String newStatus = status.trim().toUpperCase();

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

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        order.setStatus(newStatus);

        return orderRepository.save(order);
    }

    @Transactional(readOnly = true)
    public List<AdminOrderResponse> getAllOrdersForAdmin() {

        List<Order> orders =
                orderRepository.findAllByOrderByOrderDateDesc();

        return orders.stream().map(order -> {

            List<OrderItem> items =
                    orderItemRepository.findByOrder_Id(order.getId());

            return new AdminOrderResponse(order, items);

        }).toList();
    }

    // ==========================================
    // ADMIN DELIVERY ASSIGNMENT
    // ==========================================

    @Transactional
    public AdminOrderResponse assignDeliveryPartner(
            Long orderId,
            Long partnerId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        User partner = userRepository.findById(partnerId)
                .orElseThrow(() ->
                        new RuntimeException("Delivery partner not found"));

        if (!"DELIVERY_PARTNER".equalsIgnoreCase(partner.getRole())) {
            throw new RuntimeException(
                    "Selected user is not a delivery partner");
        }

        // DAY 34: Prevent assignment to unavailable partners.
        if (!partner.isAvailable()) {
            throw new RuntimeException(
                    "Selected delivery partner is currently unavailable");
        }

        if ("CANCELLED".equalsIgnoreCase(order.getStatus())
                || "DELIVERED".equalsIgnoreCase(order.getStatus())) {

            throw new RuntimeException(
                    "Cannot assign a cancelled or delivered order");
        }

        String currentAssignmentStatus =
                order.getDeliveryAssignmentStatus();

        if (order.getDeliveryPartner() != null
                && !"REJECTED".equalsIgnoreCase(currentAssignmentStatus)) {

            throw new RuntimeException(
                    "Order is already assigned. Reassignment is allowed only after rejection."
            );
        }

        order.setDeliveryPartner(partner);
        order.setDeliveryAssignmentStatus("ASSIGNED");

        Order savedOrder = orderRepository.save(order);

        List<OrderItem> items =
                orderItemRepository.findByOrder_Id(savedOrder.getId());

        return new AdminOrderResponse(savedOrder, items);
    }

    // ==========================================
    // DELIVERY PARTNER OPERATIONS
    // ==========================================

    @Transactional(readOnly = true)
    public List<DeliveryOrderResponse> getDeliveryPartnerOrders(
            String email) {

        User partner = getDeliveryPartner(email);

        List<Order> orders =
                orderRepository.findByDeliveryPartnerOrderByOrderDateDesc(
                        partner);

        return orders.stream().map(order -> {

            List<OrderItem> items =
                    orderItemRepository.findByOrder_Id(order.getId());

            return new DeliveryOrderResponse(order, items);

        }).toList();
    }

    // ==========================================
    // DAY 34: GET DELIVERY PARTNER AVAILABILITY
    // ==========================================

    @Transactional(readOnly = true)
    public AvailabilityResponse getDeliveryPartnerAvailability(
            String email) {

        User partner = getDeliveryPartner(email);

        boolean available = partner.isAvailable();

        String message = available
                ? "You are available for delivery assignments"
                : "You are unavailable for delivery assignments";

        return new AvailabilityResponse(available, message);
    }

    // ==========================================
    // ACCEPT DELIVERY ASSIGNMENT
    // ==========================================

    @Transactional
    public DeliveryOrderResponse acceptDeliveryAssignment(
            String email,
            Long orderId) {

        Order order = getAssignedOrder(email, orderId);

        if (!"ASSIGNED".equalsIgnoreCase(
                order.getDeliveryAssignmentStatus())) {

            throw new RuntimeException(
                    "This assignment cannot be accepted");
        }

        if ("CANCELLED".equalsIgnoreCase(order.getStatus())
                || "DELIVERED".equalsIgnoreCase(order.getStatus())) {

            throw new RuntimeException(
                    "This order cannot be accepted");
        }

        order.setDeliveryAssignmentStatus("ACCEPTED");

        Order savedOrder = orderRepository.save(order);

        return createDeliveryOrderResponse(savedOrder);
    }

    // ==========================================
    // REJECT DELIVERY ASSIGNMENT
    // ==========================================

    @Transactional
    public DeliveryOrderResponse rejectDeliveryAssignment(
            String email,
            Long orderId) {

        Order order = getAssignedOrder(email, orderId);

        if (!"ASSIGNED".equalsIgnoreCase(
                order.getDeliveryAssignmentStatus())) {

            throw new RuntimeException(
                    "This assignment cannot be rejected");
        }

        order.setDeliveryAssignmentStatus("REJECTED");

        Order savedOrder = orderRepository.save(order);

        return createDeliveryOrderResponse(savedOrder);
    }

    // ==========================================
    // DELIVERY STATUS UPDATES - DAY 33
    // ==========================================

    @Transactional
    public DeliveryOrderResponse markOrderPickedUp(
            String email,
            Long orderId) {

        return updateDeliveryStatus(
                email,
                orderId,
                "PICKED_UP",
                null
        );
    }

    @Transactional
    public DeliveryOrderResponse markOrderOutForDelivery(
            String email,
            Long orderId) {

        return updateDeliveryStatus(
                email,
                orderId,
                "OUT_FOR_DELIVERY",
                "PICKED_UP"
        );
    }

    @Transactional
    public DeliveryOrderResponse markOrderDelivered(
            String email,
            Long orderId) {

        return updateDeliveryStatus(
                email,
                orderId,
                "DELIVERED",
                "OUT_FOR_DELIVERY"
        );
    }

    private DeliveryOrderResponse updateDeliveryStatus(
            String email,
            Long orderId,
            String newStatus,
            String requiredCurrentStatus) {

        Order order = getAssignedOrder(email, orderId);

        if (!"ACCEPTED".equalsIgnoreCase(
                order.getDeliveryAssignmentStatus())) {

            throw new RuntimeException(
                    "You must accept the delivery assignment before updating its status"
            );
        }

        String currentStatus = order.getStatus();

        if ("CANCELLED".equalsIgnoreCase(currentStatus)) {
            throw new RuntimeException(
                    "Cannot update a cancelled order");
        }

        if ("DELIVERED".equalsIgnoreCase(currentStatus)) {
            throw new RuntimeException(
                    "This order has already been delivered");
        }

        if (requiredCurrentStatus == null) {

            if ("PICKED_UP".equalsIgnoreCase(currentStatus)
                    || "OUT_FOR_DELIVERY".equalsIgnoreCase(currentStatus)) {

                throw new RuntimeException(
                        "This order has already been picked up");
            }

        } else if (!requiredCurrentStatus.equalsIgnoreCase(currentStatus)) {

            throw new RuntimeException(
                    "Invalid delivery status transition. Current status: "
                            + currentStatus
                            + ", required status: "
                            + requiredCurrentStatus
            );
        }

        order.setStatus(newStatus);

        Order savedOrder = orderRepository.save(order);

        return createDeliveryOrderResponse(savedOrder);
    }

    // ==========================================
    // DELIVERY HELPER METHODS
    // ==========================================

    private User getDeliveryPartner(String email) {

        User partner = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!"DELIVERY_PARTNER".equalsIgnoreCase(partner.getRole())) {
            throw new RuntimeException(
                    "Access denied. Delivery partner account required.");
        }

        return partner;
    }

    private Order getAssignedOrder(String email, Long orderId) {

        User partner = getDeliveryPartner(email);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (order.getDeliveryPartner() == null
                || !order.getDeliveryPartner().getId().equals(
                        partner.getId())) {

            throw new RuntimeException(
                    "You are not authorized to access this delivery assignment"
            );
        }

        return order;
    }

    private DeliveryOrderResponse createDeliveryOrderResponse(Order order) {

        List<OrderItem> items =
                orderItemRepository.findByOrder_Id(order.getId());

        return new DeliveryOrderResponse(order, items);
    }
}