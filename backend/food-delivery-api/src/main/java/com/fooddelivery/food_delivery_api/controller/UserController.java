
package com.fooddelivery.food_delivery_api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.AuthResponse;
import com.fooddelivery.food_delivery_api.dto.UpdateProfileRequest;
import com.fooddelivery.food_delivery_api.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // GET MY PROFILE
    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile(
            @AuthenticationPrincipal UserDetails userDetails) {

        try {
            return ResponseEntity.ok(
                    userService.getMyProfile(userDetails.getUsername()));

        } catch (RuntimeException exception) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }

    // UPDATE MY PROFILE
    @PutMapping("/me")
    public ResponseEntity<?> updateMyProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request) {

        try {
            AuthResponse response =
                    userService.updateMyProfile(
                            userDetails.getUsername(), request);

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            if ("Email already registered!".equals(
                    exception.getMessage())) {

                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(exception.getMessage());
            }

            return ResponseEntity.badRequest()
                    .body(exception.getMessage());
        }
    }
}
