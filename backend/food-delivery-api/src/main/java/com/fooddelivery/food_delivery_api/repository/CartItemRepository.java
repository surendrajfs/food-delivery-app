
package com.fooddelivery.food_delivery_api.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fooddelivery.food_delivery_api.entity.CartItem;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.entity.FoodItem;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByUser(User user);

    Optional<CartItem> findByUserAndFoodItem(User user, FoodItem foodItem);

    void deleteByUser(User user);

    void deleteByUserAndFoodItem(User user, FoodItem foodItem);

    boolean existsByFoodItem_Id(Long foodItemId);
}
