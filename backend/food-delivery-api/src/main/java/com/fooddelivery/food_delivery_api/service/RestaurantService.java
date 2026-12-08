package com.fooddelivery.food_delivery_api.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.fooddelivery.food_delivery_api.entity.Restaurant;
import com.fooddelivery.food_delivery_api.repository.RestaurantRepository;

@Service
public class RestaurantService {

	private final RestaurantRepository restaurantRepository;

	public RestaurantService(RestaurantRepository restaurantRepository) {
		this.restaurantRepository = restaurantRepository;
	}

	// Get all restaurants
	public List<Restaurant> getAllRestaurants() {
		return restaurantRepository.findAll();
	}

	// Get restaurant by ID
	public Optional<Restaurant> getRestaurantById(Long id) {
		return restaurantRepository.findById(id);
	}
}
