package com.fooddelivery.food_delivery_api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.entity.User;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserOrderByOrderDateDesc(User user);

    List<Order> findAllByOrderByOrderDateDesc();

    List<Order> findByDeliveryPartnerOrderByOrderDateDesc(User deliveryPartner);
}