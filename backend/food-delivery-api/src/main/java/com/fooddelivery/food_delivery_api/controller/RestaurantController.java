package com.fooddelivery.food_delivery_api.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.entity.Restaurant;
import com.fooddelivery.food_delivery_api.service.RestaurantService;

@RestController
@RequestMapping("/api/restaurants")
@CrossOrigin(origins = "http://localhost:5173")
public class RestaurantController {

	private final RestaurantService restaurantService;

	public RestaurantController(RestaurantService restaurantService) {
		this.restaurantService = restaurantService;
	}

	// GET all restaurants
	@GetMapping
	public ResponseEntity<List<Restaurant>> getAllRestaurants() {

		return ResponseEntity.ok(restaurantService.getAllRestaurants());
	}

	// GET restaurant by ID
	@GetMapping("/{id}")
	public ResponseEntity<Restaurant> getRestaurantById(@PathVariable Long id) {

		return restaurantService.getRestaurantById(id).map(ResponseEntity::ok)
				.orElseGet(() -> ResponseEntity.notFound().build());
	}
}
