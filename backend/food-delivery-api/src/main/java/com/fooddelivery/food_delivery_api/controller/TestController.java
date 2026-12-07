package com.fooddelivery.food_delivery_api.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class TestController {

	@GetMapping("/test")
	public String testApi() {

		return "FoodieExpress Backend Connected Successfully!";
	}

	@GetMapping("/protected/test")
	public String protectedTest() {
		return "JWT Authentication Successful! Welcome to FoodieExpress.";
	}

}