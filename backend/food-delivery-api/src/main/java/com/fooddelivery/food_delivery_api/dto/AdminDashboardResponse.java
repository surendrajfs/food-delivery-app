
package com.fooddelivery.food_delivery_api.dto;

public class AdminDashboardResponse {

    private long totalRestaurants;
    private long totalFoodItems;
    private long totalOrders;
    private long totalUsers;

    public AdminDashboardResponse(
            long totalRestaurants,
            long totalFoodItems,
            long totalOrders,
            long totalUsers) {
        this.totalRestaurants = totalRestaurants;
        this.totalFoodItems = totalFoodItems;
        this.totalOrders = totalOrders;
        this.totalUsers = totalUsers;
    }

    public long getTotalRestaurants() {
        return totalRestaurants;
    }

    public long getTotalFoodItems() {
        return totalFoodItems;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public long getTotalUsers() {
        return totalUsers;
    }
}
