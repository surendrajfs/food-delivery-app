
package com.fooddelivery.food_delivery_api.service;

import org.springframework.stereotype.Service;

import com.fooddelivery.food_delivery_api.dto.AdminDashboardResponse;
import com.fooddelivery.food_delivery_api.repository.RestaurantRepository;
import com.fooddelivery.food_delivery_api.repository.FoodItemRepository;
import com.fooddelivery.food_delivery_api.repository.OrderRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
public class AdminDashboardService {

    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public AdminDashboardService(
            RestaurantRepository restaurantRepository,
            FoodItemRepository foodItemRepository,
            OrderRepository orderRepository,
            UserRepository userRepository) {
        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    public AdminDashboardResponse getDashboardStatistics() {

        return new AdminDashboardResponse(
                restaurantRepository.count(),
                foodItemRepository.count(),
                orderRepository.count(),
                userRepository.count()
        );
    }
}
