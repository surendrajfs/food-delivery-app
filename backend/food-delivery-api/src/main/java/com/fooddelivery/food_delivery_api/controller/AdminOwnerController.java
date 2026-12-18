
package com.fooddelivery.food_delivery_api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.RegisterRequest;
import com.fooddelivery.food_delivery_api.dto.UserProfileResponse;
import com.fooddelivery.food_delivery_api.entity.Restaurant;
import com.fooddelivery.food_delivery_api.service.RestaurantService;
import com.fooddelivery.food_delivery_api.service.UserService;

@RestController
@RequestMapping("/api/admin/owners")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminOwnerController {

    private final UserService userService;
    private final RestaurantService restaurantService;

    public AdminOwnerController(
            UserService userService,
            RestaurantService restaurantService) {
        this.userService = userService;
        this.restaurantService = restaurantService;
    }

    // Admin: Create restaurant owner account
    @PostMapping
    public ResponseEntity<UserProfileResponse> createRestaurantOwner(
            @RequestBody RegisterRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.createRestaurantOwner(request));
    }

    // Admin: Assign restaurant to owner
    @PutMapping("/{ownerId}/restaurants/{restaurantId}")
    public ResponseEntity<Restaurant> assignRestaurantToOwner(
            @PathVariable Long ownerId,
            @PathVariable Long restaurantId) {

        return ResponseEntity.ok(
                restaurantService.assignRestaurantToOwner(
                        ownerId, restaurantId));
    }
}
