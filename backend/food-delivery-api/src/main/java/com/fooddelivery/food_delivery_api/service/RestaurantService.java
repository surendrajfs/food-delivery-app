
package com.fooddelivery.food_delivery_api.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.fooddelivery.food_delivery_api.entity.Restaurant;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.FoodItemRepository;
import com.fooddelivery.food_delivery_api.repository.RestaurantRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;
    private final UserRepository userRepository;

    public RestaurantService(
            RestaurantRepository restaurantRepository,
            FoodItemRepository foodItemRepository,
            UserRepository userRepository) {

        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
        this.userRepository = userRepository;
    }

    // ==============================
    // PUBLIC RESTAURANT OPERATIONS
    // ==============================

    public List<Restaurant> getAllRestaurants() {
        return restaurantRepository.findAll();
    }

    public java.util.Optional<Restaurant> getRestaurantById(Long id) {
        return restaurantRepository.findById(id);
    }

    // ==============================
    // ADMIN RESTAURANT OPERATIONS
    // ==============================

    public Restaurant addRestaurant(Restaurant restaurant) {
        restaurant.setId(null);

        // Admin-created restaurants remain unassigned initially.
        restaurant.setOwner(null);

        return restaurantRepository.save(restaurant);
    }

    public Restaurant updateRestaurant(
            Long id,
            Restaurant updatedRestaurant) {

        Restaurant existing = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Restaurant not found"));

        updateRestaurantDetails(existing, updatedRestaurant);

        return restaurantRepository.save(existing);
    }

    public void deleteRestaurant(Long id) {
        Restaurant restaurant = getRestaurantOrThrow(id);

        checkFoodItemsBeforeDelete(id);

        restaurantRepository.delete(restaurant);
    }
    

    // ADMIN: Assign an existing restaurant to an owner
    public Restaurant assignRestaurantToOwner(
            Long ownerId,
            Long restaurantId) {

        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Owner account not found"));

        if (!"RESTAURANT_OWNER".equals(owner.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected user is not a restaurant owner");
        }

        Restaurant restaurant = getRestaurantOrThrow(restaurantId);

        restaurant.setOwner(owner);

        return restaurantRepository.save(restaurant);
    }


    // ==============================
    // RESTAURANT OWNER OPERATIONS
    // ==============================

    // Get only the logged-in owner's restaurants
    public List<Restaurant> getMyRestaurants(String ownerEmail) {

        User owner = getOwner(ownerEmail);

        return restaurantRepository.findByOwner_Id(owner.getId());
    }

    // Create a restaurant assigned to the logged-in owner
    public Restaurant addRestaurantForOwner(
            String ownerEmail,
            Restaurant restaurant) {

        User owner = getOwner(ownerEmail);

        restaurant.setId(null);
        restaurant.setOwner(owner);

        return restaurantRepository.save(restaurant);
    }

    // Update only a restaurant belonging to the logged-in owner
    public Restaurant updateRestaurantForOwner(
            Long id,
            String ownerEmail,
            Restaurant updatedRestaurant) {

        User owner = getOwner(ownerEmail);

        Restaurant existing = getRestaurantOrThrow(id);

        verifyOwnership(existing, owner);

        updateRestaurantDetails(existing, updatedRestaurant);

        return restaurantRepository.save(existing);
    }

    // Delete only a restaurant belonging to the logged-in owner
    public void deleteRestaurantForOwner(
            Long id,
            String ownerEmail) {

        User owner = getOwner(ownerEmail);

        Restaurant restaurant = getRestaurantOrThrow(id);

        verifyOwnership(restaurant, owner);

        checkFoodItemsBeforeDelete(id);

        restaurantRepository.delete(restaurant);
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

    private void verifyOwnership(
            Restaurant restaurant,
            User owner) {

        if (restaurant.getOwner() == null
                || !restaurant.getOwner().getId().equals(owner.getId())) {

            // Return 404 so another owner's restaurant is not exposed.
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Restaurant not found");
        }
    }

    private void updateRestaurantDetails(
            Restaurant existing,
            Restaurant updated) {

        existing.setName(updated.getName());
        existing.setCuisine(updated.getCuisine());
        existing.setCategory(updated.getCategory());
        existing.setImage(updated.getImage());
        existing.setRating(updated.getRating());
        existing.setDeliveryTime(updated.getDeliveryTime());
        existing.setPrice(updated.getPrice());
    }

    private void checkFoodItemsBeforeDelete(Long id) {

        if (foodItemRepository.existsByRestaurantId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delete or move this restaurant's food items before deleting it");
        }
    }
}
