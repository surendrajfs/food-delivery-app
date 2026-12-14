
package com.fooddelivery.food_delivery_api.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.fooddelivery.food_delivery_api.entity.FoodItem;
import com.fooddelivery.food_delivery_api.entity.Restaurant;
import com.fooddelivery.food_delivery_api.repository.FoodItemRepository;
import com.fooddelivery.food_delivery_api.repository.OrderItemRepository;
import com.fooddelivery.food_delivery_api.repository.CartItemRepository;
import com.fooddelivery.food_delivery_api.repository.RestaurantRepository;

@Service
public class FoodItemService {

    private final FoodItemRepository foodItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;

    public FoodItemService(
            FoodItemRepository foodItemRepository,
            RestaurantRepository restaurantRepository,
            OrderItemRepository orderItemRepository,
            CartItemRepository cartItemRepository) {

        this.foodItemRepository = foodItemRepository;
        this.restaurantRepository = restaurantRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartItemRepository = cartItemRepository;
    }

    public List<FoodItem> getFoodItemsByRestaurant(Long restaurantId) {
        return foodItemRepository.findByRestaurantId(restaurantId);
    }

    public FoodItem addFoodItem(Long restaurantId, FoodItem foodItem) {

        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Restaurant not found"));

        foodItem.setRestaurant(restaurant);

        return foodItemRepository.save(foodItem);
    }

    public FoodItem updateFoodItem(Long id, FoodItem updatedFoodItem) {

        FoodItem existing = foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food item not found"));

        existing.setName(updatedFoodItem.getName());
        existing.setDescription(updatedFoodItem.getDescription());
        existing.setPrice(updatedFoodItem.getPrice());
        existing.setImageUrl(updatedFoodItem.getImageUrl());
        existing.setCategory(updatedFoodItem.getCategory());
        existing.setAvailable(updatedFoodItem.isAvailable());

        return foodItemRepository.save(existing);
    }

    @Transactional
    public void deleteFoodItem(Long id) {

        FoodItem foodItem = foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food item not found"));

        boolean alreadyOrdered =
                orderItemRepository.existsByFoodItem_Id(id);

        if (alreadyOrdered) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this food item because it exists in order history. Mark it as unavailable instead.");
        }

        boolean inCustomerCart =
                cartItemRepository.existsByFoodItem_Id(id);

        if (inCustomerCart) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this food item because it exists in a customer cart. Mark it as unavailable instead.");
        }

        foodItemRepository.delete(foodItem);
    }
}
