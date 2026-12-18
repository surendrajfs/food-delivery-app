
package com.fooddelivery.food_delivery_api.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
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

    // Public: Get all restaurants
    @GetMapping
    public ResponseEntity<List<Restaurant>> getAllRestaurants() {
        return ResponseEntity.ok(restaurantService.getAllRestaurants());
    }

    // Public: Get restaurant by ID
    @GetMapping("/{id}")
    public ResponseEntity<Restaurant> getRestaurantById(
            @PathVariable Long id) {
        return restaurantService.getRestaurantById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Admin: Add restaurant
    @PostMapping
    public ResponseEntity<Restaurant> addRestaurant(
            @RequestBody Restaurant restaurant) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(restaurantService.addRestaurant(restaurant));
    }

    // Admin: Update restaurant
    @PutMapping("/{id}")
    public ResponseEntity<Restaurant> updateRestaurant(
            @PathVariable Long id,
            @RequestBody Restaurant restaurant) {
        return ResponseEntity.ok(
                restaurantService.updateRestaurant(id, restaurant));
    }

    // Admin: Delete restaurant
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRestaurant(
            @PathVariable Long id) {
        restaurantService.deleteRestaurant(id);
        return ResponseEntity.noContent().build();
    }

    // Owner: Get assigned restaurants
    @GetMapping("/owner/mine")
    public ResponseEntity<List<Restaurant>> getMyRestaurants(
            Authentication authentication) {
        return ResponseEntity.ok(
                restaurantService.getMyRestaurants(authentication.getName()));
    }

    // Owner: Add restaurant
    @PostMapping("/owner")
    public ResponseEntity<Restaurant> addRestaurantForOwner(
            @RequestBody Restaurant restaurant,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                restaurantService.addRestaurantForOwner(
                        authentication.getName(), restaurant));
    }

    // Owner: Update assigned restaurant
    @PutMapping("/owner/{id}")
    public ResponseEntity<Restaurant> updateRestaurantForOwner(
            @PathVariable Long id,
            @RequestBody Restaurant restaurant,
            Authentication authentication) {
        return ResponseEntity.ok(
                restaurantService.updateRestaurantForOwner(
                        id, authentication.getName(), restaurant));
    }

    // Owner: Delete assigned restaurant
    @DeleteMapping("/owner/{id}")
    public ResponseEntity<Void> deleteRestaurantForOwner(
            @PathVariable Long id,
            Authentication authentication) {
        restaurantService.deleteRestaurantForOwner(
                id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
