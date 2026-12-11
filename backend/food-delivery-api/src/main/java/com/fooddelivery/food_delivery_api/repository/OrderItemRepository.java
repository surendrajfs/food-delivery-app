
package com.fooddelivery.food_delivery_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fooddelivery.food_delivery_api.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

}
