
package com.fooddelivery.food_delivery_api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fooddelivery.food_delivery_api.entity.PaymentAttemptItem;

public interface PaymentAttemptItemRepository
        extends JpaRepository<PaymentAttemptItem, Long> {

    List<PaymentAttemptItem> findByPaymentAttempt_Id(Long paymentAttemptId);

    boolean existsByFoodItem_Id(Long foodItemId);
}
