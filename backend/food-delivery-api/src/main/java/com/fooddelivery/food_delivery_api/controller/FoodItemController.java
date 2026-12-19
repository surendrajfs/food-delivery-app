
package com.fooddelivery.food_delivery_api.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.entity.FoodItem;
import com.fooddelivery.food_delivery_api.service.FoodItemService;

@RestController
@RequestMapping("/api/food-items")
@CrossOrigin(origins = "http://localhost:5173")
public class FoodItemController {

    private final FoodItemService foodItemService;

    public FoodItemController(FoodItemService foodItemService) {
        this.foodItemService = foodItemService;
    }

    // Public: Get food items by restaurant
    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<FoodItem>> getFoodItemsByRestaurant(
            @PathVariable Long restaurantId) {
        return ResponseEntity.ok(
                foodItemService.getFoodItemsByRestaurant(restaurantId));
    }

    // Admin: Add food item
    @PostMapping("/restaurant/{restaurantId}")
    public ResponseEntity<FoodItem> addFoodItem(
            @PathVariable Long restaurantId,
            @RequestBody FoodItem foodItem) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(foodItemService.addFoodItem(restaurantId, foodItem));
    }

    // Admin: Update food item
    @PutMapping("/{id}")
    public ResponseEntity<FoodItem> updateFoodItem(
            @PathVariable Long id,
            @RequestBody FoodItem foodItem) {
        return ResponseEntity.ok(
                foodItemService.updateFoodItem(id, foodItem));
    }

    // Admin: Delete food item
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFoodItem(
            @PathVariable Long id) {
        foodItemService.deleteFoodItem(id);
        return ResponseEntity.noContent().build();
    }

    // Owner: Add food item to an assigned restaurant
    @PostMapping("/owner/restaurant/{restaurantId}")
    public ResponseEntity<FoodItem> addFoodItemForOwner(
            @PathVariable Long restaurantId,
            @RequestBody FoodItem foodItem,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                foodItemService.addFoodItemForOwner(
                        restaurantId,
                        authentication.getName(),
                        foodItem));
    }

    // Owner: Update food item
    @PutMapping("/owner/{id}")
    public ResponseEntity<FoodItem> updateFoodItemForOwner(
            @PathVariable Long id,
            @RequestBody FoodItem foodItem,
            Authentication authentication) {
        return ResponseEntity.ok(
                foodItemService.updateFoodItemForOwner(
                        id,
                        authentication.getName(),
                        foodItem));
    }

    // Owner: Delete food item
    @DeleteMapping("/owner/{id}")
    public ResponseEntity<Void> deleteFoodItemForOwner(
            @PathVariable Long id,
            Authentication authentication) {
        foodItemService.deleteFoodItemForOwner(
                id,
                authentication.getName());
        return ResponseEntity.noContent().build();
    }

    // Owner: Update food item availability
    @PatchMapping("/owner/{id}/availability")
    public ResponseEntity<FoodItem> updateAvailabilityForOwner(
            @PathVariable Long id,
            @RequestBody AvailabilityRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                foodItemService.updateAvailabilityForOwner(
                        id,
                        authentication.getName(),
                        request.isAvailable()));
    }

    // Request body for availability update
    public static class AvailabilityRequest {

        private boolean available;

        public boolean isAvailable() {
            return available;
        }

        public void setAvailable(boolean available) {
            this.available = available;
        }
    }
}
