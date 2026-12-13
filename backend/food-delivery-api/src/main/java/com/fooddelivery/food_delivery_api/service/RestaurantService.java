package com.fooddelivery.food_delivery_api.service;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.fooddelivery.food_delivery_api.entity.Restaurant;
import com.fooddelivery.food_delivery_api.repository.FoodItemRepository;
import com.fooddelivery.food_delivery_api.repository.RestaurantRepository;

@Service
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;

    public RestaurantService(
            RestaurantRepository restaurantRepository,
            FoodItemRepository foodItemRepository) {
        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
    }

    public List<Restaurant> getAllRestaurants() {
        return restaurantRepository.findAll();
    }

    public Optional<Restaurant> getRestaurantById(Long id) {
        return restaurantRepository.findById(id);
    }

    public Restaurant addRestaurant(Restaurant restaurant) {
        restaurant.setId(null);
        return restaurantRepository.save(restaurant);
    }

    public Restaurant updateRestaurant(Long id, Restaurant updatedRestaurant) {
        Restaurant existing = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Restaurant not found"));

        existing.setName(updatedRestaurant.getName());
        existing.setCuisine(updatedRestaurant.getCuisine());
        existing.setCategory(updatedRestaurant.getCategory());
        existing.setImage(updatedRestaurant.getImage());
        existing.setRating(updatedRestaurant.getRating());
        existing.setDeliveryTime(updatedRestaurant.getDeliveryTime());
        existing.setPrice(updatedRestaurant.getPrice());

        return restaurantRepository.save(existing);
    }

    public void deleteRestaurant(Long id) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Restaurant not found"));

        if (foodItemRepository.existsByRestaurantId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delete or move this restaurant's food items before deleting it");
        }

        restaurantRepository.delete(restaurant);
    }
}