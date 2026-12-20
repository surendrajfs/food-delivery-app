package com.fooddelivery.food_delivery_api.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.fooddelivery.food_delivery_api.dto.AuthResponse;
import com.fooddelivery.food_delivery_api.dto.LoginRequest;
import com.fooddelivery.food_delivery_api.dto.RegisterRequest;
import com.fooddelivery.food_delivery_api.dto.UpdateProfileRequest;
import com.fooddelivery.food_delivery_api.dto.UserProfileResponse;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.UserRepository;
import com.fooddelivery.food_delivery_api.security.JwtService;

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

    // ==========================================
    // CUSTOMER REGISTRATION
    // ==========================================

    public String registerUser(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(
                passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());

        // Public registration always creates CUSTOMER
        user.setRole("CUSTOMER");

        userRepository.save(user);

        return "Registration successful!";
    }

    // ==========================================
    // ADMIN: CREATE RESTAURANT OWNER
    // ==========================================

    public UserProfileResponse createRestaurantOwner(
            RegisterRequest request) {

        validateAccountRequest(request);

        String email = request.getEmail().trim();

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered!");
        }

        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(
                passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());

        user.setRole("RESTAURANT_OWNER");

        User savedUser = userRepository.save(user);

        return convertToProfileResponse(savedUser);
    }

    // ==========================================
    // ADMIN: CREATE DELIVERY PARTNER
    // ==========================================

    public UserProfileResponse createDeliveryPartner(
            RegisterRequest request) {

        validateAccountRequest(request);

        String email = request.getEmail().trim();

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered!");
        }

        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(
                passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());

        user.setRole("DELIVERY_PARTNER");

        // New delivery partners are available by default.
        user.setAvailable(true);

        User savedUser = userRepository.save(user);

        return convertToProfileResponse(savedUser);
    }

    // ==========================================
    // COMMON ACCOUNT VALIDATION
    // ==========================================

    private void validateAccountRequest(RegisterRequest request) {

        if (request.getName() == null
                || request.getName().isBlank()) {

            throw new RuntimeException("Name cannot be empty");
        }

        if (request.getEmail() == null
                || request.getEmail().isBlank()) {

            throw new RuntimeException("Email cannot be empty");
        }

        if (request.getPassword() == null
                || request.getPassword().length() < 8) {

            throw new RuntimeException(
                    "Password must contain at least 8 characters");
        }
    }

    // ==========================================
    // LOGIN USER
    // ==========================================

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

    // ==========================================
    // GET LOGGED-IN USER PROFILE
    // ==========================================

    public UserProfileResponse getMyProfile(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return convertToProfileResponse(user);
    }

    // ==========================================
    // UPDATE LOGGED-IN USER PROFILE
    // ==========================================

    public AuthResponse updateMyProfile(
            String currentEmail,
            UpdateProfileRequest request) {

        User user = userRepository.findByEmail(currentEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (request.getName() == null
                || request.getName().isBlank()) {

            throw new RuntimeException("Name cannot be empty");
        }

        if (request.getEmail() == null
                || request.getEmail().isBlank()) {

            throw new RuntimeException("Email cannot be empty");
        }

        String newEmail = request.getEmail().trim();

        Optional<User> existingUser =
                userRepository.findByEmail(newEmail);

        if (existingUser.isPresent()
                && !existingUser.get().getId().equals(user.getId())) {

            throw new RuntimeException("Email already registered!");
        }

        user.setName(request.getName().trim());
        user.setEmail(newEmail);
        user.setPhone(request.getPhone());

        User updatedUser = userRepository.save(user);

        String newToken =
                jwtService.generateToken(updatedUser.getEmail());

        AuthResponse response = new AuthResponse();

        response.setToken(newToken);
        response.setMessage("Profile updated successfully!");
        response.setUserId(updatedUser.getId());
        response.setName(updatedUser.getName());
        response.setEmail(updatedUser.getEmail());
        response.setRole(updatedUser.getRole());

        return response;
    }

    // ==========================================
    // DAY 34: GET DELIVERY PARTNER PROFILE
    // ==========================================

    public UserProfileResponse getDeliveryPartnerProfile(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (!"DELIVERY_PARTNER".equalsIgnoreCase(user.getRole())) {
            throw new RuntimeException(
                    "Delivery partner account required");
        }

        return convertToProfileResponse(user);
    }

    // ==========================================
    // DAY 34: UPDATE DELIVERY PARTNER AVAILABILITY
    // ==========================================

    public boolean updateDeliveryPartnerAvailability(
            String email,
            Boolean available) {

        if (available == null) {
            throw new RuntimeException(
                    "Availability value is required");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (!"DELIVERY_PARTNER".equalsIgnoreCase(user.getRole())) {
            throw new RuntimeException(
                    "Delivery partner account required");
        }

        user.setAvailable(available);

        userRepository.save(user);

        return user.isAvailable();
    }

    // ==========================================
    // CONVERT USER TO PROFILE RESPONSE
    // ==========================================

    private UserProfileResponse convertToProfileResponse(User user) {

        return new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole());
    }
}