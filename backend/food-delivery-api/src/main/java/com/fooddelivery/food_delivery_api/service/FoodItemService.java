
package com.fooddelivery.food_delivery_api.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.fooddelivery.food_delivery_api.entity.FoodItem;
import com.fooddelivery.food_delivery_api.repository.FoodItemRepository;

@Service
public class FoodItemService {

    private final FoodItemRepository foodItemRepository;

    public FoodItemService(FoodItemRepository foodItemRepository) {
        this.foodItemRepository = foodItemRepository;
    }

    public List<FoodItem> getFoodItemsByRestaurant(Long restaurantId) {

        return foodItemRepository.findByRestaurantId(restaurantId);
    }
}
