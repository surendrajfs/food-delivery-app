
package com.fooddelivery.food_delivery_api.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.entity.CartItem;
import com.fooddelivery.food_delivery_api.service.CartService;

@RestController
@RequestMapping("/api/cart")
public class CartController {

	private final CartService cartService;

	public CartController(CartService cartService) {
		this.cartService = cartService;
	}

	// Get cart
	@GetMapping
	public ResponseEntity<List<CartItem>> getCart(Principal principal) {
		return ResponseEntity.ok(cartService.getCart(principal.getName()));
	}

	// Add food to cart
	@PostMapping("/add/{foodId}")
	public ResponseEntity<CartItem> addToCart(Principal principal, @PathVariable Long foodId) {

		return ResponseEntity.ok(cartService.addToCart(principal.getName(), foodId));
	}

	// Increase quantity
	@PutMapping("/increase/{foodId}")
	public ResponseEntity<CartItem> increaseQuantity(Principal principal, @PathVariable Long foodId) {

		return ResponseEntity.ok(cartService.increaseQuantity(principal.getName(), foodId));
	}

	// Decrease quantity
	@PutMapping("/decrease/{foodId}")
	public ResponseEntity<Void> decreaseQuantity(Principal principal, @PathVariable Long foodId) {

		cartService.decreaseQuantity(principal.getName(), foodId);

		return ResponseEntity.noContent().build();
	}

	// Remove food
	@DeleteMapping("/remove/{foodId}")
	public ResponseEntity<Void> removeFromCart(Principal principal, @PathVariable Long foodId) {

		cartService.removeFromCart(principal.getName(), foodId);

		return ResponseEntity.noContent().build();
	}

	// Clear cart
	@DeleteMapping("/clear")
	public ResponseEntity<Void> clearCart(Principal principal) {

		cartService.clearCart(principal.getName());

		return ResponseEntity.noContent().build();
	}
}
