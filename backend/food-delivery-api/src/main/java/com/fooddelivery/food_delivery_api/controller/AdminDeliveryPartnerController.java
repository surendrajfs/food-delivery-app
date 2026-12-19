
package com.fooddelivery.food_delivery_api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.RegisterRequest;
import com.fooddelivery.food_delivery_api.dto.UserProfileResponse;
import com.fooddelivery.food_delivery_api.service.UserService;

@RestController
@RequestMapping("/api/admin/delivery-partners")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminDeliveryPartnerController {

    private final UserService userService;

    public AdminDeliveryPartnerController(UserService userService) {
        this.userService = userService;
    }

    // Admin: Create delivery partner account
    @PostMapping
    public ResponseEntity<UserProfileResponse> createDeliveryPartner(
            @RequestBody RegisterRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.createDeliveryPartner(request));
    }
}
