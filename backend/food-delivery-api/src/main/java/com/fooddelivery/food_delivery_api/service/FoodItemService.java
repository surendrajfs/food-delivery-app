
package com.fooddelivery.food_delivery_api.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.fooddelivery.food_delivery_api.entity.FoodItem;
import com.fooddelivery.food_delivery_api.entity.Restaurant;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.FoodItemRepository;
import com.fooddelivery.food_delivery_api.repository.OrderItemRepository;
import com.fooddelivery.food_delivery_api.repository.CartItemRepository;
import com.fooddelivery.food_delivery_api.repository.PaymentAttemptItemRepository;
import com.fooddelivery.food_delivery_api.repository.RestaurantRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
public class FoodItemService {

    private final FoodItemRepository foodItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;
    private final PaymentAttemptItemRepository paymentAttemptItemRepository;
    private final UserRepository userRepository;

    public FoodItemService(
            FoodItemRepository foodItemRepository,
            RestaurantRepository restaurantRepository,
            OrderItemRepository orderItemRepository,
            CartItemRepository cartItemRepository,
            PaymentAttemptItemRepository paymentAttemptItemRepository,
            UserRepository userRepository) {

        this.foodItemRepository = foodItemRepository;
        this.restaurantRepository = restaurantRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartItemRepository = cartItemRepository;
        this.paymentAttemptItemRepository = paymentAttemptItemRepository;
        this.userRepository = userRepository;
    }

    // ==============================
    // PUBLIC FOOD ITEM OPERATIONS
    // ==============================

    public List<FoodItem> getFoodItemsByRestaurant(Long restaurantId) {
        return foodItemRepository.findByRestaurantId(restaurantId);
    }

    // ==============================
    // ADMIN FOOD ITEM OPERATIONS
    // ==============================

    public FoodItem addFoodItem(Long restaurantId, FoodItem foodItem) {

        Restaurant restaurant = getRestaurantOrThrow(restaurantId);

        foodItem.setId(null);
        foodItem.setRestaurant(restaurant);

        return foodItemRepository.save(foodItem);
    }

    public FoodItem updateFoodItem(Long id, FoodItem updatedFoodItem) {

        FoodItem existing = getFoodItemOrThrow(id);

        updateFoodItemDetails(existing, updatedFoodItem);

        return foodItemRepository.save(existing);
    }

    @Transactional
    public void deleteFoodItem(Long id) {

        FoodItem foodItem = getFoodItemOrThrow(id);

        checkBeforeDelete(id);

        foodItemRepository.delete(foodItem);
    }

    // ==============================
    // RESTAURANT OWNER OPERATIONS
    // ==============================

    public FoodItem addFoodItemForOwner(
            Long restaurantId,
            String ownerEmail,
            FoodItem foodItem) {

        User owner = getOwner(ownerEmail);

        Restaurant restaurant = getRestaurantOrThrow(restaurantId);

        verifyOwnership(restaurant, owner);

        foodItem.setId(null);
        foodItem.setRestaurant(restaurant);

        return foodItemRepository.save(foodItem);
    }

    public FoodItem updateFoodItemForOwner(
            Long id,
            String ownerEmail,
            FoodItem updatedFoodItem) {

        User owner = getOwner(ownerEmail);

        FoodItem existing = getFoodItemOrThrow(id);

        verifyOwnership(existing.getRestaurant(), owner);

        updateFoodItemDetails(existing, updatedFoodItem);

        return foodItemRepository.save(existing);
    }

    @Transactional
    public void deleteFoodItemForOwner(
            Long id,
            String ownerEmail) {

        User owner = getOwner(ownerEmail);

        FoodItem foodItem = getFoodItemOrThrow(id);

        verifyOwnership(foodItem.getRestaurant(), owner);

        checkBeforeDelete(id);

        foodItemRepository.delete(foodItem);
    }

    // Owner: Toggle food item availability
    public FoodItem updateAvailabilityForOwner(
            Long id,
            String ownerEmail,
            boolean available) {

        User owner = getOwner(ownerEmail);

        FoodItem foodItem = getFoodItemOrThrow(id);

        verifyOwnership(foodItem.getRestaurant(), owner);

        foodItem.setAvailable(available);

        return foodItemRepository.save(foodItem);
    }

    // ==============================
    // PRIVATE HELPER METHODS
    // ==============================

    private User getOwner(String email) {

        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner account not found"));

        if (!"RESTAURANT_OWNER".equals(owner.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Restaurant owner access required");
        }

        return owner;
    }

    private Restaurant getRestaurantOrThrow(Long id) {

        return restaurantRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Restaurant not found"));
    }

    private FoodItem getFoodItemOrThrow(Long id) {

        return foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food item not found"));
    }

    private void verifyOwnership(
            Restaurant restaurant,
            User owner) {

        if (restaurant == null
                || restaurant.getOwner() == null
                || !restaurant.getOwner().getId().equals(owner.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Restaurant not found");
        }
    }

    private void updateFoodItemDetails(
            FoodItem existing,
            FoodItem updated) {

        existing.setName(updated.getName());
        existing.setDescription(updated.getDescription());
        existing.setPrice(updated.getPrice());
        existing.setImageUrl(updated.getImageUrl());
        existing.setCategory(updated.getCategory());
        existing.setAvailable(updated.isAvailable());
    }

    private void checkBeforeDelete(Long id) {

        boolean alreadyOrdered =
                orderItemRepository.existsByFoodItem_Id(id);

        if (alreadyOrdered) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this food item because it exists in order history. Mark it as unavailable instead.");
        }

        boolean inCustomerCart =
                cartItemRepository.existsByFoodItem_Id(id);

        if (inCustomerCart) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this food item because it exists in a customer cart. Mark it as unavailable instead.");
        }

        boolean inPaymentSnapshot =
                paymentAttemptItemRepository.existsByFoodItem_Id(id);

        if (inPaymentSnapshot) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this food item because it is referenced by a payment attempt. Mark it as unavailable instead.");
        }
    }
}
