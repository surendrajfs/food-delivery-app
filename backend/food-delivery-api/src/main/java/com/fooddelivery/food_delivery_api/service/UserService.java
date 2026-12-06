package com.fooddelivery.food_delivery_api.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import com.fooddelivery.food_delivery_api.dto.LoginRequest;
import com.fooddelivery.food_delivery_api.dto.AuthResponse;
import com.fooddelivery.food_delivery_api.security.JwtService;
import java.util.Optional;
import org.springframework.stereotype.Service;

import com.fooddelivery.food_delivery_api.dto.RegisterRequest;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    
    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    

    public String registerUser(RegisterRequest request) {

        // Check whether email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        // Create new user
        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        // Encrypt password
        user.setPassword(
            passwordEncoder.encode(request.getPassword())
        );

        user.setPhone(request.getPhone());
        user.setRole("CUSTOMER");

        // Save user in MySQL
        userRepository.save(user);

        return "Registration successful!";
    }

public AuthResponse loginUser(LoginRequest request) {

    Optional<User> optionalUser =
            userRepository.findByEmail(request.getEmail());

    if (optionalUser.isEmpty()) {
        throw new RuntimeException("Invalid email or password!");
    }

    User user = optionalUser.get();

    if (!passwordEncoder.matches(
            request.getPassword(),
            user.getPassword())) {

        throw new RuntimeException("Invalid email or password!");
    }

    String token = jwtService.generateToken(user.getEmail());

    AuthResponse response = new AuthResponse();

    response.setToken(token);
    response.setMessage("Login successful!");
    response.setUserId(user.getId());
    response.setName(user.getName());
    response.setEmail(user.getEmail());
    response.setRole(user.getRole());

    return response;
}

}
