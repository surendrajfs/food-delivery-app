import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Restaurants from "./pages/Restaurants";
import RestaurantDetails from "./pages/RestaurantDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import ProtectedRoute from "./components/ProtectedRoute";
import MyOrders from "./pages/MyOrders";

import AdminDashboard from "./pages/AdminDashboard";
import AdminRoute from "./components/AdminRoute";
import AdminRestaurants from "./pages/AdminRestaurants";
import AdminFoodItems from "./pages/AdminFoodItems";
import AdminOrders from "./pages/AdminOrders";

import MyProfile from "./pages/MyProfile";

import OwnerRoute from "./components/OwnerRoute";
import OwnerDashboard from "./pages/OwnerDashboard";
import MyRestaurants from "./pages/MyRestaurants";
import OwnerFoodItems from "./pages/OwnerFoodItems";

import DeliveryPartnerRoute from "./components/DeliveryPartnerRoute";
import DeliveryDashboard from "./pages/DeliveryDashboard";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/restaurants" element={<Restaurants />} />

        <Route
          path="/restaurants/:id"
          element={<RestaurantDetails />}
        />

        <Route path="/cart" element={<Cart />} />

        {/* Customer routes */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/order-success"
          element={
            <ProtectedRoute>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />

        <Route path="/my-orders" element={<MyOrders />} />

        {/* Admin routes */}
        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/restaurants"
          element={
            <AdminRoute>
              <AdminRestaurants />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/food-items"
          element={
            <AdminRoute>
              <AdminFoodItems />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <AdminRoute>
              <AdminOrders />
            </AdminRoute>
          }
        />

        {/* Shared authenticated routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MyProfile />
            </ProtectedRoute>
          }
        />

        {/* Restaurant Owner routes */}
        <Route
          path="/owner/dashboard"
          element={
            <OwnerRoute>
              <OwnerDashboard />
            </OwnerRoute>
          }
        />

        <Route
          path="/owner/restaurants"
          element={
            <OwnerRoute>
              <MyRestaurants />
            </OwnerRoute>
          }
        />

        <Route
          path="/owner/food-items"
          element={
            <OwnerRoute>
              <OwnerFoodItems />
            </OwnerRoute>
          }
        />

        {/* Delivery Partner routes */}
        <Route
          path="/delivery/dashboard"
          element={
            <DeliveryPartnerRoute>
              <DeliveryDashboard />
            </DeliveryPartnerRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;