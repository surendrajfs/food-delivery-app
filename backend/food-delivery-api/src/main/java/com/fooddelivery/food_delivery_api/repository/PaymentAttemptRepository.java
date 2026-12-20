
package com.fooddelivery.food_delivery_api.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.fooddelivery.food_delivery_api.entity.PaymentAttempt;

public interface PaymentAttemptRepository
        extends JpaRepository<PaymentAttempt, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT p FROM PaymentAttempt p
        WHERE p.razorpayOrderId = :orderId
    """)
    Optional<PaymentAttempt> findByRazorpayOrderIdForUpdate(
            @Param("orderId") String orderId
    );
}
