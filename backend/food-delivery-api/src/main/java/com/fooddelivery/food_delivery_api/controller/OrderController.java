
package com.fooddelivery.food_delivery_api.controller;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fooddelivery.food_delivery_api.dto.OrderResponse;
import com.fooddelivery.food_delivery_api.entity.Order;
import com.fooddelivery.food_delivery_api.service.OrderService;
import com.fooddelivery.food_delivery_api.dto.OrderDetailsResponse;
import com.fooddelivery.food_delivery_api.dto.OrderStatusRequest;


@RestController
@RequestMapping("/api/orders")
public class OrderController {

	private final OrderService orderService;

	public OrderController(OrderService orderService) {
		this.orderService = orderService;
	}

	@PostMapping("/place")
	public ResponseEntity<OrderResponse> placeOrder(Principal principal, @RequestBody OrderRequest request) {

		Order order = orderService.placeOrder(principal.getName(), request.getDeliveryAddress());

		return ResponseEntity.ok(new OrderResponse(order));
	}

	@GetMapping("/my-orders")
	public ResponseEntity<List<OrderResponse>> getMyOrders(Principal principal) {

		List<Order> orders = orderService.getMyOrders(principal.getName());

		List<OrderResponse> response = orders.stream().map(OrderResponse::new).collect(Collectors.toList());

		return ResponseEntity.ok(response);
	}

	@GetMapping("/{orderId}")
	public ResponseEntity<OrderDetailsResponse> getOrderDetails(Principal principal, @PathVariable Long orderId) {

		OrderDetailsResponse response = orderService.getOrderDetails(principal.getName(), orderId);

		return ResponseEntity.ok(response);
	}

	public static class OrderRequest {

		private String deliveryAddress;

		public String getDeliveryAddress() {
			return deliveryAddress;
		}

		public void setDeliveryAddress(String deliveryAddress) {
			this.deliveryAddress = deliveryAddress;
		}
	}
	@PutMapping("/{orderId}/status")
	public ResponseEntity<OrderResponse> updateOrderStatus(
	        @PathVariable Long orderId,
	        @RequestBody OrderStatusRequest request) {

	    Order updatedOrder = orderService.updateOrderStatus(
	            orderId,
	            request.getStatus()
	    );

	    return ResponseEntity.ok(new OrderResponse(updatedOrder));
	}
}
