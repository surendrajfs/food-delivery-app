
package com.fooddelivery.food_delivery_api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fooddelivery.food_delivery_api.entity.Restaurant;

@Repository
public interface RestaurantRepository
        extends JpaRepository<Restaurant, Long> {

    // Find all restaurants assigned to a particular owner
    List<Restaurant> findByOwner_Id(Long ownerId);

    // Check whether a restaurant belongs to a particular owner
    boolean existsByIdAndOwner_Id(Long restaurantId, Long ownerId);
}
