
package com.fooddelivery.food_delivery_api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.RegisterRequest;
import com.fooddelivery.food_delivery_api.dto.LoginRequest;
import com.fooddelivery.food_delivery_api.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    // CUSTOMER REGISTRATION
    @PostMapping("/register")
    public ResponseEntity<String> register(
            @Valid @RequestBody RegisterRequest request) {

        try {
            String message = userService.registerUser(request);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(message);

        } catch (RuntimeException exception) {

            if ("Email already registered!".equals(
                    exception.getMessage())) {

                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body(exception.getMessage());
            }

            throw exception;
        }
    }

    // CUSTOMER LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request) {

        try {
            return ResponseEntity.ok(
                    userService.loginUser(request)
            );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password!");
        }
    }
}
