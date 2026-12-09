
package com.fooddelivery.food_delivery_api.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fooddelivery.food_delivery_api.entity.CartItem;
import com.fooddelivery.food_delivery_api.entity.FoodItem;
import com.fooddelivery.food_delivery_api.entity.User;
import com.fooddelivery.food_delivery_api.repository.CartItemRepository;
import com.fooddelivery.food_delivery_api.repository.FoodItemRepository;
import com.fooddelivery.food_delivery_api.repository.UserRepository;

@Service
@Transactional
public class CartService {

	private final CartItemRepository cartItemRepository;
	private final FoodItemRepository foodItemRepository;
	private final UserRepository userRepository;

	public CartService(CartItemRepository cartItemRepository, FoodItemRepository foodItemRepository,
			UserRepository userRepository) {

		this.cartItemRepository = cartItemRepository;
		this.foodItemRepository = foodItemRepository;
		this.userRepository = userRepository;
	}

	private User getUser(String email) {
		return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
	}

	// Get customer's cart
	@Transactional(readOnly = true)
	public List<CartItem> getCart(String email) {
		User user = getUser(email);
		return cartItemRepository.findByUser(user);
	}

	// Add food to cart
	public CartItem addToCart(String email, Long foodId) {

		User user = getUser(email);

		FoodItem food = foodItemRepository.findById(foodId)
				.orElseThrow(() -> new RuntimeException("Food item not found"));

		if (!food.isAvailable()) {
			throw new RuntimeException("Food item is currently unavailable");
		}

		CartItem cartItem = cartItemRepository.findByUserAndFoodItem(user, food).orElse(null);

		if (cartItem != null) {
			cartItem.setQuantity(cartItem.getQuantity() + 1);
		} else {
			cartItem = new CartItem();
			cartItem.setUser(user);
			cartItem.setFoodItem(food);
			cartItem.setQuantity(1);
		}

		return cartItemRepository.save(cartItem);
	}

	// Increase quantity
	public CartItem increaseQuantity(String email, Long foodId) {

		User user = getUser(email);

		FoodItem food = foodItemRepository.findById(foodId)
				.orElseThrow(() -> new RuntimeException("Food item not found"));

		CartItem cartItem = cartItemRepository.findByUserAndFoodItem(user, food)
				.orElseThrow(() -> new RuntimeException("Cart item not found"));

		if (!food.isAvailable()) {
			throw new RuntimeException("Food item is currently unavailable");
		}

		cartItem.setQuantity(cartItem.getQuantity() + 1);

		return cartItemRepository.save(cartItem);
	}

	// Decrease quantity
	public void decreaseQuantity(String email, Long foodId) {

		User user = getUser(email);

		FoodItem food = foodItemRepository.findById(foodId)
				.orElseThrow(() -> new RuntimeException("Food item not found"));

		CartItem cartItem = cartItemRepository.findByUserAndFoodItem(user, food)
				.orElseThrow(() -> new RuntimeException("Cart item not found"));

		if (cartItem.getQuantity() <= 1) {
			cartItemRepository.delete(cartItem);
		} else {
			cartItem.setQuantity(cartItem.getQuantity() - 1);
			cartItemRepository.save(cartItem);
		}
	}

	// Remove food from cart
	public void removeFromCart(String email, Long foodId) {

		User user = getUser(email);

		FoodItem food = foodItemRepository.findById(foodId)
				.orElseThrow(() -> new RuntimeException("Food item not found"));

		cartItemRepository.deleteByUserAndFoodItem(user, food);
	}

	// Clear entire cart
	public void clearCart(String email) {
		User user = getUser(email);
		cartItemRepository.deleteByUser(user);
	}
}
