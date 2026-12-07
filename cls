[1mdiff --git a/backend/food-delivery-api/pom.xml b/backend/food-delivery-api/pom.xml[m
[1mindex f2ace92..64cf79a 100644[m
[1m--- a/backend/food-delivery-api/pom.xml[m
[1m+++ b/backend/food-delivery-api/pom.xml[m
[36m@@ -79,6 +79,27 @@[m
 			<artifactId>spring-boot-starter-webmvc-test</artifactId>[m
 			<scope>test</scope>[m
 		</dependency>[m
[32m+[m[41m		[m
[32m+[m[32m<dependency>[m
[32m+[m[32m    <groupId>io.jsonwebtoken</groupId>[m
[32m+[m[32m    <artifactId>jjwt-api</artifactId>[m
[32m+[m[32m    <version>0.12.6</version>[m
[32m+[m[32m</dependency>[m
[32m+[m
[32m+[m[32m<dependency>[m
[32m+[m[32m    <groupId>io.jsonwebtoken</groupId>[m
[32m+[m[32m    <artifactId>jjwt-impl</artifactId>[m
[32m+[m[32m    <version>0.12.6</version>[m
[32m+[m[32m    <scope>runtime</scope>[m
[32m+[m[32m</dependency>[m
[32m+[m
[32m+[m[32m<dependency>[m
[32m+[m[32m    <groupId>io.jsonwebtoken</groupId>[m
[32m+[m[32m    <artifactId>jjwt-jackson</artifactId>[m
[32m+[m[32m    <version>0.12.6</version>[m
[32m+[m[32m    <scope>runtime</scope>[m
[32m+[m[32m</dependency>[m
[32m+[m
 	</dependencies>[m
 [m
 	<build>[m
[1mdiff --git a/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/config/SecurityConfig.java b/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/config/SecurityConfig.java[m
[1mindex 3c427fe..69c2023 100644[m
[1m--- a/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/config/SecurityConfig.java[m
[1m+++ b/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/config/SecurityConfig.java[m
[36m@@ -11,6 +11,8 @@[m [mimport org.springframework.web.cors.UrlBasedCorsConfigurationSource;[m
 import org.springframework.security.config.annotation.web.builders.HttpSecurity;[m
 import org.springframework.security.config.http.SessionCreationPolicy;[m
 import org.springframework.security.web.SecurityFilterChain;[m
[32m+[m[32mimport org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;[m
[32m+[m[32mimport org.springframework.security.crypto.password.PasswordEncoder;[m
 [m
 @Configuration[m
 public class SecurityConfig {[m
[36m@@ -66,4 +68,8 @@[m [mpublic class SecurityConfig {[m
 [m
         return source;[m
     }[m
[32m+[m[32m    @Bean[m
[32m+[m[32m    public PasswordEncoder passwordEncoder() {[m
[32m+[m[32m        return new BCryptPasswordEncoder();[m
[32m+[m[32m    }[m
 }[m
\ No newline at end of file[m
[1mdiff --git a/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/controller/AuthController.java b/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/controller/AuthController.java[m
[1mnew file mode 100644[m
[1mindex 0000000..86cdb72[m
[1m--- /dev/null[m
[1m+++ b/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/controller/AuthController.java[m
[36m@@ -0,0 +1,65 @@[m
[32m+[m
[32m+[m[32mpackage com.fooddelivery.food_delivery_api.controller;[m
[32m+[m
[32m+[m[32mimport org.springframework.http.HttpStatus;[m
[32m+[m[32mimport org.springframework.http.ResponseEntity;[m
[32m+[m[32mimport org.springframework.web.bind.annotation.*;[m
[32m+[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.dto.RegisterRequest;[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.dto.LoginRequest;[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.service.UserService;[m
[32m+[m
[32m+[m[32m@RestController[m
[32m+[m[32m@RequestMapping("/api/auth")[m
[32m+[m[32mpublic class AuthController {[m
[32m+[m
[32m+[m[32m    private final UserService userService;[m
[32m+[m
[32m+[m[32m    public AuthController(UserService userService) {[m
[32m+[m[32m        this.userService = userService;[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    // CUSTOMER REGISTRATION[m
[32m+[m[32m    @PostMapping("/register")[m
[32m+[m[32m    public ResponseEntity<String> register([m
[32m+[m[32m            @RequestBody RegisterRequest request) {[m
[32m+[m
[32m+[m[32m        try {[m
[32m+[m[32m            String message = userService.registerUser(request);[m
[32m+[m
[32m+[m[32m            return ResponseEntity[m
[32m+[m[32m                    .status(HttpStatus.CREATED)[m
[32m+[m[32m                    .body(message);[m
[32m+[m
[32m+[m[32m        } catch (RuntimeException exception) {[m
[32m+[m
[32m+[m[32m            if ("Email already registered!".equals([m
[32m+[m[32m                    exception.getMessage())) {[m
[32m+[m
[32m+[m[32m                return ResponseEntity[m
[32m+[m[32m                        .status(HttpStatus.CONFLICT)[m
[32m+[m[32m                        .body(exception.getMessage());[m
[32m+[m[32m            }[m
[32m+[m
[32m+[m[32m            throw exception;[m
[32m+[m[32m        }[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    // CUSTOMER LOGIN[m
[32m+[m[32m    @PostMapping("/login")[m
[32m+[m[32m    public ResponseEntity<?> login([m
[32m+[m[32m            @RequestBody LoginRequest request) {[m
[32m+[m
[32m+[m[32m        try {[m
[32m+[m[32m            return ResponseEntity.ok([m
[32m+[m[32m                    userService.loginUser(request)[m
[32m+[m[32m            );[m
[32m+[m
[32m+[m[32m        } catch (RuntimeException exception) {[m
[32m+[m
[32m+[m[32m            return ResponseEntity[m
[32m+[m[32m                    .status(HttpStatus.UNAUTHORIZED)[m
[32m+[m[32m                    .body(exception.getMessage());[m
[32m+[m[32m        }[m
[32m+[m[32m    }[m
[32m+[m[32m}[m
[1mdiff --git a/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/security/JwtService.java b/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/security/JwtService.java[m
[1mnew file mode 100644[m
[1mindex 0000000..2201011[m
[1m--- /dev/null[m
[1m+++ b/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/security/JwtService.java[m
[36m@@ -0,0 +1,67 @@[m
[32m+[m[32mpackage com.fooddelivery.food_delivery_api.security;[m
[32m+[m
[32m+[m[32mimport java.util.Date;[m
[32m+[m
[32m+[m[32mimport javax.crypto.SecretKey;[m
[32m+[m
[32m+[m[32mimport org.springframework.beans.factory.annotation.Value;[m
[32m+[m[32mimport org.springframework.stereotype.Service;[m
[32m+[m
[32m+[m[32mimport io.jsonwebtoken.Claims;[m
[32m+[m[32mimport io.jsonwebtoken.Jwts;[m
[32m+[m[32mimport io.jsonwebtoken.io.Decoders;[m
[32m+[m[32mimport io.jsonwebtoken.security.Keys;[m
[32m+[m
[32m+[m[32m@Service[m
[32m+[m[32mpublic class JwtService {[m
[32m+[m
[32m+[m[32m    private final SecretKey secretKey;[m
[32m+[m[32m    private final long expiration;[m
[32m+[m
[32m+[m[32m    public JwtService([m
[32m+[m[32m            @Value("${app.jwt.secret}") String secret,[m
[32m+[m[32m            @Value("${app.jwt.expiration}") long expiration) {[m
[32m+[m
[32m+[m[32m        this.secretKey = Keys.hmacShaKeyFor([m
[32m+[m[32m                Decoders.BASE64.decode(secret)[m
[32m+[m[32m        );[m
[32m+[m
[32m+[m[32m        this.expiration = expiration;[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    public String generateToken(String email) {[m
[32m+[m
[32m+[m[32m        Date now = new Date();[m
[32m+[m[32m        Date expiryDate = new Date(now.getTime() + expiration);[m
[32m+[m
[32m+[m[32m        return Jwts.builder()[m
[32m+[m[32m                .subject(email)[m
[32m+[m[32m                .issuedAt(now)[m
[32m+[m[32m                .expiration(expiryDate)[m
[32m+[m[32m                .signWith(secretKey)[m
[32m+[m[32m                .compact();[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    public String extractEmail(String token) {[m
[32m+[m[32m        return extractAllClaims(token).getSubject();[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    public boolean isTokenValid(String token, String email) {[m
[32m+[m
[32m+[m[32m        String tokenEmail = extractEmail(token);[m
[32m+[m
[32m+[m[32m        return tokenEmail.equals(email)[m
[32m+[m[32m                && extractAllClaims(token)[m
[32m+[m[32m                        .getExpiration()[m
[32m+[m[32m                        .after(new Date());[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    private Claims extractAllClaims(String token) {[m
[32m+[m
[32m+[m[32m        return Jwts.parser()[m
[32m+[m[32m                .verifyWith(secretKey)[m
[32m+[m[32m                .build()[m
[32m+[m[32m                .parseSignedClaims(token)[m
[32m+[m[32m                .getPayload();[m
[32m+[m[32m    }[m
[32m+[m[32m}[m
[1mdiff --git a/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/service/UserService.java b/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/service/UserService.java[m
[1mnew file mode 100644[m
[1mindex 0000000..fb45686[m
[1m--- /dev/null[m
[1m+++ b/backend/food-delivery-api/src/main/java/com/fooddelivery/food_delivery_api/service/UserService.java[m
[36m@@ -0,0 +1,92 @@[m
[32m+[m[32mpackage com.fooddelivery.food_delivery_api.service;[m
[32m+[m
[32m+[m[32mimport org.springframework.security.crypto.password.PasswordEncoder;[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.dto.LoginRequest;[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.dto.AuthResponse;[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.security.JwtService;[m
[32m+[m[32mimport java.util.Optional;[m
[32m+[m[32mimport org.springframework.stereotype.Service;[m
[32m+[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.dto.RegisterRequest;[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.entity.User;[m
[32m+[m[32mimport com.fooddelivery.food_delivery_api.repository.UserRepository;[m
[32m+[m
[32m+[m[32m@Service[m
[32m+[m[32mpublic class UserService {[m
[32m+[m
[32m+[m[32m    private final UserRepository userRepository;[m
[32m+[m[32m    private final PasswordEncoder passwordEncoder;[m
[32m+[m[32m    private final JwtService jwtService;[m
[32m+[m[41m    [m
[32m+[m[32m    public UserService([m
[32m+[m[32m            UserRepository userRepository,[m
[32m+[m[32m            PasswordEncoder passwordEncoder,[m
[32m+[m[32m            JwtService jwtService) {[m
[32m+[m
[32m+[m[32m        this.userRepository = userRepository;[m
[32m+[m[32m        this.passwordEncoder = passwordEncoder;[m
[32m+[m[32m        this.jwtService = jwtService;[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[41m    [m
[32m+[m
[32m+[m[32m    public String registerUser(RegisterRequest request) {[m
[32m+[m
[32m+[m[32m        // Check whether email already exists[m
[32m+[m[32m        if (userRepository.existsByEmail(request.getEmail())) {[m
[32m+[m[32m            throw new RuntimeException("Email already registered!");[m
[32m+[m[32m        }[m
[32m+[m
[32m+[m[32m        // Create new user[m
[32m+[m[32m        User user = new User();[m
[32m+[m
[32m+[m[32m        user.setName(request.getName());[m
[32m+[m[32m        user.setEmail(request.getEmail());[m
[32m+[m
[32m+[m[32m        // Encrypt password[m
[32m+[m[32m        user.setPassword([m
[32m+[m[32m            passwordEncoder.encode(request.getPassword())[m
[32m+[m[32m        );[m
[32m+[m
[32m+[m[32m        user.setPhone(request.getPhone());[m
[32m+[m[32m        user.setRole("CUSTOMER");[m
[32m+[m
[32m+[m[32m        // Save user in MySQL[m
[32m+[m[32m        userRepository.save(user);[m
[32m+[m
[32m+[m[32m        return "Registration successful!";[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32mpublic AuthResponse loginUser(LoginRequest request) {[m
[32m+[m
[32m+[m[32m    Optional<User> optionalUser =[m
[32m+[m[32m            userRepository.findByEmail(request.getEmail());[m
[32m+[m
[32m+[m[32m    if (optionalUser.isEmpty()) {[m
[32m+[m[32m        throw new RuntimeException("Invalid email or password!");[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    User user = optionalUser.get();[m
[32m+[m
[32m+[m[32m    if (!passwordEncoder.matches([m
[32m+[m[32m            request.getPassword(),[m
[32m+[m[32m            user.getPassword())) {[m
[32m+[m
[32m+[m[32m        throw new RuntimeException("Invalid email or password!");[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    String token = jwtService.generateToken(user.getEmail());[m
[32m+[m
[32m+[m[32m    AuthResponse response = new AuthResponse();[m
[32m+[m
[32m+[m[32m    response.setToken(token);[m
[32m+[m[32m    response.setMessage("Login successful!");[m
[32m+[m[32m    response.setUserId(user.getId());[m
[32m+[m[32m    response.setName(user.getName());[m
[32m+[m[32m    response.setEmail(user.getEmail());[m
[32m+[m[32m    response.setRole(user.getRole());[m
[32m+[m
[32m+[m[32m    return response;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m}[m
[1mdiff --git a/backend/food-delivery-api/src/main/resources/application.yaml b/backend/food-delivery-api/src/main/resources/application.yaml[m
[1mindex b2a04d7..2e3b773 100644[m
[1m--- a/backend/food-delivery-api/src/main/resources/application.yaml[m
[1m+++ b/backend/food-delivery-api/src/main/resources/application.yaml[m
[36m@@ -1,3 +1,4 @@[m
[32m+[m
 spring:[m
   application:[m
     name: food-delivery-api[m
[36m@@ -11,9 +12,11 @@[m [mspring:[m
     hibernate:[m
       ddl-auto: update[m
     show-sql: true[m
[31m-    properties:[m
[31m-      hibernate:[m
[31m-        dialect: org.hibernate.dialect.MySQLDialect[m
[32m+[m
[32m+[m[32mapp:[m
[32m+[m[32m  jwt:[m
[32m+[m[32m    secret: ${JWT_SECRET}[m
[32m+[m[32m    expiration: 86400000[m
 [m
 server:[m
[31m-  port: 8080[m
\ No newline at end of file[m
[32m+[m[32m  port: 8080[m
[1mdiff --git a/frontend/food-delivery-ui/src/components/Navbar.jsx b/frontend/food-delivery-ui/src/components/Navbar.jsx[m
[1mindex 8326849..295e74d 100644[m
[1m--- a/frontend/food-delivery-ui/src/components/Navbar.jsx[m
[1m+++ b/frontend/food-delivery-ui/src/components/Navbar.jsx[m
[36m@@ -1,28 +1,81 @@[m
 [m
[31m-import { Link } from "react-router-dom";[m
[32m+[m[32mimport { Link, useNavigate } from "react-router-dom";[m
[32m+[m[32mimport { useState, useEffect } from "react";[m
 import { useCart } from "../context/CartContext";[m
 [m
 function Navbar() {[m
   const { cartItems } = useCart();[m
[32m+[m[32m  const navigate = useNavigate();[m
[32m+[m
[32m+[m[32m  const [user, setUser] = useState(() => {[m
[32m+[m[32m    const savedUser = localStorage.getItem("user");[m
[32m+[m[32m    return savedUser ? JSON.parse(savedUser) : null;[m
[32m+[m[32m  });[m
[32m+[m
[32m+[m[32m  const cartCount = cartItems.reduce([m
[32m+[m[32m    (total, item) => total + item.quantity,[m
[32m+[m[32m    0[m
[32m+[m[32m  );[m
[32m+[m
[32m+[m[32m  useEffect(() => {[m
[32m+[m[32m    const handleStorageChange = () => {[m
[32m+[m[32m      const savedUser = localStorage.getItem("user");[m
[32m+[m[32m      setUser(savedUser ? JSON.parse(savedUser) : null);[m
[32m+[m[32m    };[m
[32m+[m
[32m+[m[32m    window.addEventListener("storage", handleStorageChange);[m
[32m+[m
[32m+[m[32m    return () => {[m
[32m+[m[32m      window.removeEventListener("storage", handleStorageChange);[m
[32m+[m[32m    };[m
[32m+[m[32m  }, []);[m
[32m+[m
[32m+[m[32m  const handleLogout = () => {[m
[32m+[m[32m    localStorage.removeItem("token");[m
[32m+[m[32m    localStorage.removeItem("user");[m
[32m+[m
[32m+[m[32m    setUser(null);[m
[32m+[m[32m    navigate("/login");[m
[32m+[m[32m  };[m
 [m
[31m-const cartCount = cartItems.reduce([m
[31m-  (total, item) => total + item.quantity,[m
[31m-  0[m
[31m-);[m
   return ([m
     <nav className="navbar">[m
       <div className="logo">[m
[31m-        <Link to="/">Foodie<span>Express</span></Link>[m
[32m+[m[32m        <Link to="/">[m
[32m+[m[32m          Foodie<span>Express</span>[m
[32m+[m[32m        </Link>[m
       </div>[m
 [m
       <div className="nav-links">[m
         <Link to="/">Home</Link>[m
         <Link to="/restaurants">Restaurants</Link>[m
[31m-        <Link to="/cart" className="nav-link">🛒 Cart ({cartCount})</Link>[m
[31m-        <Link to="/login">Login</Link>[m
[31m-        <Link to="/register" className="register-btn">[m
[31m-          Sign Up[m
[32m+[m
[32m+[m[32m        <Link to="/cart" className="nav-link">[m
[32m+[m[32m          🛒 Cart ({cartCount})[m
         </Link>[m
[32m+[m
[32m+[m[32m        {user ? ([m
[32m+[m[32m          <>[m
[32m+[m[32m            <span className="user-name">[m
[32m+[m[32m              👤 {user.name || user.email}[m
[32m+[m[32m            </span>[m
[32m+[m
[32m+[m[32m            <button[m
[32m+[m[32m              className="logout-btn"[m
[32m+[m[32m              onClick={handleLogout}[m
[32m+[m[32m            >[m
[32m+[m[32m              Logout[m
[32m+[m[32m            </button>[m
[32m+[m[32m          </>[m
[32m+[m[32m        ) : ([m
[32m+[m[32m          <>[m
[32m+[m[32m            <Link to="/login">Login</Link>[m
[32m+[m
[32m+[m[32m            <Link to="/register" className="register-btn">[m
[32m+[m[32m              Sign Up[m
[32m+[m[32m            </Link>[m
[32m+[m[32m          </>[m
[32m+[m[32m        )}[m
       </div>[m
     </nav>[m
   );[m
[1mdiff --git a/frontend/food-delivery-ui/src/index.css b/frontend/food-delivery-ui/src/index.css[m
[1mindex f8a1eb2..abe7b9c 100644[m
[1m--- a/frontend/food-delivery-ui/src/index.css[m
[1m+++ b/frontend/food-delivery-ui/src/index.css[m
[36m@@ -865,3 +865,22 @@[m [mbody h1 {[m
     padding: 25px 5%;[m
   }[m
 }[m
[32m+[m
[32m+[m[32m.user-name {[m
[32m+[m[32m  color: #ff6b00;[m
[32m+[m[32m  font-weight: 600;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.logout-btn {[m
[32m+[m[32m  background: #ff6b00;[m
[32m+[m[32m  color: white;[m
[32m+[m[32m  border: none;[m
[32m+[m[32m  padding: 9px 16px;[m
[32m+[m[32m  border-radius: 6px;[m
[32m+[m[32m  cursor: pointer;[m
[32m+[m[32m  font-weight: 600;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.logout-btn:hover {[m
[32m+[m[32m  background: #e85f00;[m
[32m+[m[32m}[m
[1mdiff --git a/frontend/food-delivery-ui/src/pages/Auth.css b/frontend/food-delivery-ui/src/pages/Auth.css[m
[1mnew file mode 100644[m
[1mindex 0000000..2a90ce0[m
[1m--- /dev/null[m
[1m+++ b/frontend/food-delivery-ui/src/pages/Auth.css[m
[36m@@ -0,0 +1,107 @@[m
[32m+[m
[32m+[m[32m.auth-container {[m
[32m+[m[32m  min-height: 80vh;[m
[32m+[m[32m  display: flex;[m
[32m+[m[32m  justify-content: center;[m
[32m+[m[32m  align-items: center;[m
[32m+[m[32m  padding: 30px 15px;[m
[32m+[m[32m  background: #fff8f2;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-card {[m
[32m+[m[32m  width: 100%;[m
[32m+[m[32m  max-width: 430px;[m
[32m+[m[32m  background: #ffffff;[m
[32m+[m[32m  padding: 35px;[m
[32m+[m[32m  border-radius: 16px;[m
[32m+[m[32m  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-card h1 {[m
[32m+[m[32m  text-align: center;[m
[32m+[m[32m  color: #ff6b00;[m
[32m+[m[32m  margin-bottom: 8px;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-subtitle {[m
[32m+[m[32m  text-align: center;[m
[32m+[m[32m  color: #777;[m
[32m+[m[32m  margin-bottom: 28px;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-form {[m
[32m+[m[32m  display: flex;[m
[32m+[m[32m  flex-direction: column;[m
[32m+[m[32m  gap: 17px;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-form label {[m
[32m+[m[32m  display: block;[m
[32m+[m[32m  margin-bottom: 7px;[m
[32m+[m[32m  font-weight: 600;[m
[32m+[m[32m  color: #333;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-form input {[m
[32m+[m[32m  width: 100%;[m
[32m+[m[32m  padding: 12px 14px;[m
[32m+[m[32m  border: 1px solid #ddd;[m
[32m+[m[32m  border-radius: 8px;[m
[32m+[m[32m  font-size: 15px;[m
[32m+[m[32m  outline: none;[m
[32m+[m[32m  box-sizing: border-box;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-form input:focus {[m
[32m+[m[32m  border-color: #ff6b00;[m
[32m+[m[32m  box-shadow: 0 0 0 3px rgba(255, 107, 0, 0.1);[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-button {[m
[32m+[m[32m  width: 100%;[m
[32m+[m[32m  padding: 13px;[m
[32m+[m[32m  border: none;[m
[32m+[m[32m  border-radius: 8px;[m
[32m+[m[32m  background: #ff6b00;[m
[32m+[m[32m  color: white;[m
[32m+[m[32m  font-size: 16px;[m
[32m+[m[32m  font-weight: 600;[m
[32m+[m[32m  cursor: pointer;[m
[32m+[m[32m  transition: background 0.2s;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-button:hover {[m
[32m+[m[32m  background: #e85f00;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-message {[m
[32m+[m[32m  text-align: center;[m
[32m+[m[32m  margin-top: 15px;[m
[32m+[m[32m  color: #d32f2f;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-message.success {[m
[32m+[m[32m  color: #218838;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-footer {[m
[32m+[m[32m  text-align: center;[m
[32m+[m[32m  margin-top: 22px;[m
[32m+[m[32m  color: #666;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-footer a {[m
[32m+[m[32m  color: #ff6b00;[m
[32m+[m[32m  text-decoration: none;[m
[32m+[m[32m  font-weight: 600;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m.auth-footer a:hover {[m
[32m+[m[32m  text-decoration: underline;[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32m@media (max-width: 480px) {[m
[32m+[m[32m  .auth-card {[m
[32m+[m[32m    padding: 25px 20px;[m
[32m+[m[32m  }[m
[32m+[m[32m}[m
[1mdiff --git a/frontend/food-delivery-ui/src/pages/Login.jsx b/frontend/food-delivery-ui/src/pages/Login.jsx[m
[1mindex 1a6cdf0..23e74f7 100644[m
[1m--- a/frontend/food-delivery-ui/src/pages/Login.jsx[m
[1m+++ b/frontend/food-delivery-ui/src/pages/Login.jsx[m
[36m@@ -1,8 +1,97 @@[m
[32m+[m
[32m+[m[32mimport { useState } from "react";[m
[32m+[m[32mimport { useNavigate } from "react-router-dom";[m
[32m+[m[32mimport api from "../services/api";[m
[32m+[m[32mimport "./Auth.css";[m
[32m+[m
 function Login() {[m
[32m+[m[32m  const navigate = useNavigate();[m
[32m+[m
[32m+[m[32m  const [email, setEmail] = useState("");[m
[32m+[m[32m  const [password, setPassword] = useState("");[m
[32m+[m[32m  const [message, setMessage] = useState("");[m
[32m+[m
[32m+[m[32m  const handleLogin = async (e) => {[m
[32m+[m[32m    e.preventDefault();[m
[32m+[m
[32m+[m[32m    try {[m
[32m+[m[32m      const response = await api.post("/auth/login", {[m
[32m+[m[32m        email,[m
[32m+[m[32m        password,[m
[32m+[m[32m      });[m
[32m+[m
[32m+[m[32m      // Save JWT token[m
[32m+[m[32m      localStorage.setItem("token", response.data.token);[m
[32m+[m
[32m+[m[32m      // Save customer details[m
[32m+[m[32m      localStorage.setItem([m
[32m+[m[32m        "user",[m
[32m+[m[32m        JSON.stringify({[m
[32m+[m[32m          userId: response.data.userId,[m
[32m+[m[32m          name: response.data.name,[m
[32m+[m[32m          email: response.data.email,[m
[32m+[m[32m          role: response.data.role,[m
[32m+[m[32m        })[m
[32m+[m[32m      );[m
[32m+[m
[32m+[m[32m      // Notify Navbar about login[m
[32m+[m[32m      window.dispatchEvent(new Event("storage"));[m
[32m+[m
[32m+[m[32m      setMessage("Login successful!");[m
[32m+[m
[32m+[m[32m      // Navigate to home page[m
[32m+[m[32m      navigate("/");[m
[32m+[m[32m    } catch (error) {[m
[32m+[m[32m      setMessage([m
[32m+[m[32m        error.response?.data || "Login failed. Please try again."[m
[32m+[m[32m      );[m
[32m+[m[32m    }[m
[32m+[m[32m  };[m
[32m+[m
   return ([m
[31m-    <div>[m
[31m-      <h1>Login</h1>[m
[31m-      <p>Welcome back!</p>[m
[32m+[m[32m    <div className="auth-container">[m
[32m+[m[32m      <div className="auth-card">[m
[32m+[m[32m        <h1>Welcome Back!</h1>[m
[32m+[m[32m        <p className="auth-subtitle">[m
[32m+[m[32m          Login to your FoodieExpress account[m
[32m+[m[32m        </p>[m
[32m+[m
[32m+[m[32m        <form className="auth-form" onSubmit={handleLogin}>[m
[32m+[m[32m          <div>[m
[32m+[m[32m            <label>Email</label>[m
[32m+[m[32m            <input[m
[32m+[m[32m              type="email"[m
[32m+[m[32m              value={email}[m
[32m+[m[32m              onChange={(e) => setEmail(e.target.value)}[m
[32m+[m[32m              placeholder="Enter your email"[m
[32m+[m[32m              required[m
[32m+[m[32m            />[m
[32m+[m[32m          </div>[m
[32m+[m
[32m+[m[32m          <div>[m
[32m+[m[32m            <label>Password</label>[m
[32m+[m[32m            <input[m
[32m+[m[32m              type="password"[m
[32m+[m[32m              value={password}[m
[32m+[m[32m              onChange={(e) => setPassword(e.target.value)}[m
[32m+[m[32m              placeholder="Enter your password"[m
[32m+[m[32m              required[m
[32m+[m[32m            />[m
[32m+[m[32m          </div>[m
[32m+[m
[32m+[m[32m          <button className="auth-button" type="submit">[m
[32m+[m[32m            Login[m
[32m+[m[32m          </button>[m
[32m+[m[32m        </form>[m
[32m+[m
[32m+[m[32m        {message && ([m
[32m+[m[32m          <p className="auth-message">{message}</p>[m
[32m+[m[32m        )}[m
[32m+[m
[32m+[m[32m        <p className="auth-footer">[m
[32m+[m[32m          Don't have an account? <a href="/register">Register</a>[m
[32m+[m[32m        </p>[m
[32m+[m[32m      </div>[m
     </div>[m
   );[m
 }[m
[1mdiff --git a/frontend/food-delivery-ui/src/pages/Register.jsx b/frontend/food-delivery-ui/src/pages/Register.jsx[m
[1mindex 214ff73..f162d55 100644[m
[1m--- a/frontend/food-delivery-ui/src/pages/Register.jsx[m
[1m+++ b/frontend/food-delivery-ui/src/pages/Register.jsx[m
[36m@@ -1,11 +1,124 @@[m
[32m+[m
[32m+[m[32mimport { useState } from "react";[m
[32m+[m[32mimport { Link } from "react-router-dom";[m
[32m+[m[32mimport api from "../services/api";[m
[32m+[m[32mimport "./Auth.css";[m
[32m+[m
 function Register() {[m
[32m+[m[32m  const [name, setName] = useState("");[m
[32m+[m[32m  const [email, setEmail] = useState("");[m
[32m+[m[32m  const [password, setPassword] = useState("");[m
[32m+[m[32m  const [phone, setPhone] = useState("");[m
[32m+[m[32m  const [message, setMessage] = useState("");[m
[32m+[m[32m  const [isSuccess, setIsSuccess] = useState(false);[m
[32m+[m
[32m+[m[32m  const handleRegister = async (event) => {[m
[32m+[m[32m    event.preventDefault();[m
[32m+[m
[32m+[m[32m    try {[m
[32m+[m[32m      const response = await api.post("/auth/register", {[m
[32m+[m[32m        name,[m
[32m+[m[32m        email,[m
[32m+[m[32m        password,[m
[32m+[m[32m        phone,[m
[32m+[m[32m      });[m
[32m+[m
[32m+[m[32m      setMessage(response.data);[m
[32m+[m[32m      setIsSuccess(true);[m
[32m+[m
[32m+[m[32m      setName("");[m
[32m+[m[32m      setEmail("");[m
[32m+[m[32m      setPassword("");[m
[32m+[m[32m      setPhone("");[m
[32m+[m
[32m+[m[32m    } catch (error) {[m
[32m+[m[32m      setMessage([m
[32m+[m[32m        error.response?.data || "Registration failed!"[m
[32m+[m[32m      );[m
[32m+[m[32m      setIsSuccess(false);[m
[32m+[m[32m    }[m
[32m+[m[32m  };[m
[32m+[m
   return ([m
[31m-    <div>[m
[31m-      <h1>Create Your Account</h1>[m
[31m-      <p>Register to order your favourite food.</p>[m
[32m+[m[32m    <div className="auth-container">[m
[32m+[m[32m      <div className="auth-card">[m
[32m+[m
[32m+[m[32m        <h1>Create Account</h1>[m
[32m+[m
[32m+[m[32m        <p className="auth-subtitle">[m
[32m+[m[32m          Register to order your favourite food![m
[32m+[m[32m        </p>[m
[32m+[m
[32m+[m[32m        <form className="auth-form" onSubmit={handleRegister}>[m
[32m+[m
[32m+[m[32m          <div>[m
[32m+[m[32m            <label>Full Name</label>[m
[32m+[m[32m            <input[m
[32m+[m[32m              type="text"[m
[32m+[m[32m              placeholder="Enter your name"[m
[32m+[m[32m              value={name}[m
[32m+[m[32m              onChange={(e) => setName(e.target.value)}[m
[32m+[m[32m              required[m
[32m+[m[32m            />[m
[32m+[m[32m          </div>[m
[32m+[m
[32m+[m[32m          <div>[m
[32m+[m[32m            <label>Email Address</label>[m
[32m+[m[32m            <input[m
[32m+[m[32m              type="email"[m
[32m+[m[32m              placeholder="Enter your email"[m
[32m+[m[32m              value={email}[m
[32m+[m[32m              onChange={(e) => setEmail(e.target.value)}[m
[32m+[m[32m              required[m
[32m+[m[32m            />[m
[32m+[m[32m          </div>[m
[32m+[m
[32m+[m[32m          <div>[m
[32m+[m[32m            <label>Password</label>[m
[32m+[m[32m            <input[m
[32m+[m[32m              type="password"[m
[32m+[m[32m              placeholder="Create a password"[m
[32m+[m[32m              value={password}[m
[32m+[m[32m              onChange={(e) => setPassword(e.target.value)}[m
[32m+[m[32m              required[m
[32m+[m[32m              minLength={8}[m
[32m+[m[32m            />[m
[32m+[m[32m          </div>[m
[32m+[m
[32m+[m[32m          <div>[m
[32m+[m[32m            <label>Phone Number</label>[m
[32m+[m[32m            <input[m
[32m+[m[32m              type="tel"[m
[32m+[m[32m              placeholder="Enter your phone number"[m
[32m+[m[32m              value={phone}[m
[32m+[m[32m              onChange={(e) => setPhone(e.target.value)}[m
[32m+[m[32m              required[m
[32m+[m[32m            />[m
[32m+[m[32m          </div>[m
[32m+[m
[32m+[m[32m          <button[m
[32m+[m[32m            className="auth-button"[m
[32m+[m[32m            type="submit"[m
[32m+[m[32m          >[m
[32m+[m[32m            Create Account[m
[32m+[m[32m          </button>[m
[32m+[m
[32m+[m[32m        </form>[m
[32m+[m
[32m+[m[32m        {message && ([m
[32m+[m[32m          <p className={`auth-message ${isSuccess ? "success" : ""}`}>[m
[32m+[m[32m            {message}[m
[32m+[m[32m          </p>[m
[32m+[m[32m        )}[m
[32m+[m
[32m+[m[32m        <p className="auth-footer">[m
[32m+[m[32m          Already have an account?{" "}[m
[32m+[m[32m          <Link to="/login">Login</Link>[m
[32m+[m[32m        </p>[m
[32m+[m
[32m+[m[32m      </div>[m
     </div>[m
   );[m
 }[m
 [m
 export default Register;[m
[31m-[m
