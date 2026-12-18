
import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminRestaurants.css";

function AdminRestaurants() {
  const emptyForm = {
    name: "",
    cuisine: "",
    category: "",
    image: "",
    rating: "0",
    deliveryTime: "",
    price: "",
  };

  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const getErrorMessage = (error, fallback) => {
    const data = error.response?.data;

    return typeof data === "string"
      ? data
      : data?.message || data?.error || fallback;
  };

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const loadRestaurants = async () => {
    setLoading(true);

    try {
      const response = await api.get("/restaurants");
      setRestaurants(response.data);
      setMessage("");
    } catch (error) {
      showMessage(
        getErrorMessage(error, "Failed to load restaurants."),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const cuisine = form.cuisine.trim();
    const category = form.category.trim();
    const deliveryTime = form.deliveryTime.trim();
    const price = form.price.trim();
    const rating = Number(form.rating);

    if (!name || !cuisine || !category || !deliveryTime || !price) {
      showMessage("Please fill in all required fields.", "error");
      return;
    }

    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      showMessage("Rating must be between 0 and 5.", "error");
      return;
    }

    if (
      form.image.trim() &&
      !/^https?:\/\/\S+$/i.test(form.image.trim())
    ) {
      showMessage("Please enter a valid image URL.", "error");
      return;
    }

    const data = {
      ...form,
      name,
      cuisine,
      category,
      deliveryTime,
      price,
      image: form.image.trim(),
      rating,
    };

    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/restaurants/${editingId}`, data);
        showMessage("Restaurant updated successfully!");
      } else {
        await api.post("/restaurants", data);
        showMessage("Restaurant added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadRestaurants();
    } catch (error) {
      showMessage(
        getErrorMessage(error, "Restaurant operation failed."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (restaurant) => {
    setEditingId(restaurant.id);

    setForm({
      name: restaurant.name || "",
      cuisine: restaurant.cuisine || "",
      category: restaurant.category || "",
      image: restaurant.image || "",
      rating: String(restaurant.rating ?? 0),
      deliveryTime: restaurant.deliveryTime || "",
      price: restaurant.price || "",
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this restaurant?")) {
      return;
    }

    setDeletingId(id);
    setMessage("");

    try {
      await api.delete(`/restaurants/${id}`);
      showMessage("Restaurant deleted successfully!");
      await loadRestaurants();
    } catch (error) {
      showMessage(
        getErrorMessage(
          error,
          "Could not delete restaurant. Check whether it has food items."
        ),
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  };

  const handleRetry = () => {
    loadRestaurants();
  };

  return (
    <main className="admin-restaurants-page">
      <header className="restaurant-admin-header">
        <div>
          <span className="restaurant-admin-eyebrow">
            FOODIEEXPRESS ADMIN
          </span>
          <h1>Restaurant Management</h1>
          <p>
            Add, update and manage restaurants available on your platform.
          </p>
        </div>

        <div className="restaurant-count">
          <span>Total Restaurants</span>
          <strong>{restaurants.length}</strong>
        </div>
      </header>

      {message && (
        <div
          className={`restaurant-admin-message ${messageType}`}
          role={messageType === "error" ? "alert" : "status"}
        >
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      <section className="restaurant-form-section">
        <div className="restaurant-section-heading">
          <div>
            <span className="restaurant-admin-eyebrow">
              RESTAURANT DETAILS
            </span>
            <h2>{editingId ? "Edit Restaurant" : "Add New Restaurant"}</h2>
            <p>
              {editingId
                ? "Update the restaurant information below."
                : "Enter the details to add a new restaurant."}
            </p>
          </div>

          {editingId && (
            <span className="editing-indicator">Editing #{editingId}</span>
          )}
        </div>

        <form className="restaurant-admin-form" onSubmit={handleSubmit}>
          <div className="restaurant-form-grid">
            <div className="restaurant-form-group">
              <label htmlFor="restaurant-name">Restaurant Name *</label>
              <input
                id="restaurant-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Paradise Biryani"
                required
              />
            </div>

            <div className="restaurant-form-group">
              <label htmlFor="restaurant-cuisine">Cuisine *</label>
              <input
                id="restaurant-cuisine"
                name="cuisine"
                value={form.cuisine}
                onChange={handleChange}
                placeholder="e.g. Indian, Chinese"
                required
              />
            </div>

            <div className="restaurant-form-group">
              <label htmlFor="restaurant-category">Category *</label>
              <input
                id="restaurant-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. Biryani"
                required
              />
            </div>

            <div className="restaurant-form-group">
              <label htmlFor="restaurant-rating">Rating</label>
              <input
                id="restaurant-rating"
                name="rating"
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={form.rating}
                onChange={handleChange}
              />
            </div>

            <div className="restaurant-form-group">
              <label htmlFor="restaurant-delivery">Delivery Time *</label>
              <input
                id="restaurant-delivery"
                name="deliveryTime"
                value={form.deliveryTime}
                onChange={handleChange}
                placeholder="e.g. 30-40 min"
                required
              />
            </div>

            <div className="restaurant-form-group">
              <label htmlFor="restaurant-price">Price Range *</label>
              <input
                id="restaurant-price"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. ₹200 for two"
                required
              />
            </div>

            <div className="restaurant-form-group full-width">
              <label htmlFor="restaurant-image">Restaurant Image URL</label>
              <input
                id="restaurant-image"
                name="image"
                type="url"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/restaurant.jpg"
              />
              <small>Enter a valid image URL. This field is optional.</small>
            </div>
          </div>

          {form.image.trim() && (
            <div className="restaurant-image-preview">
              <span>Image Preview</span>
              <img
                src={form.image}
                alt="Restaurant preview"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                onLoad={(e) => {
                  e.currentTarget.style.display = "block";
                }}
              />
            </div>
          )}

          <div className="restaurant-form-actions">
            <button
              type="submit"
              className="restaurant-submit-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Restaurant"
                  : "Add Restaurant"}
            </button>

            {editingId && (
              <button
                type="button"
                className="restaurant-cancel-btn"
                onClick={cancelEdit}
                disabled={saving}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="restaurant-list-section">
        <div className="restaurant-section-heading">
          <div>
            <span className="restaurant-admin-eyebrow">
              YOUR RESTAURANTS
            </span>
            <h2>All Restaurants</h2>
            <p>Manage the restaurants registered on FoodieExpress.</p>
          </div>

          <button
            type="button"
            className="restaurant-list-refresh"
            onClick={handleRetry}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="restaurant-list-state">
            <div className="restaurant-list-spinner" />
            <p>Loading restaurants...</p>
          </div>
        ) : restaurants.length === 0 ? (
          <div className="restaurant-list-state restaurant-empty">
            <span>🏪</span>
            <h3>No restaurants yet</h3>
            <p>Add your first restaurant using the form above.</p>
          </div>
        ) : (
          <div className="restaurant-admin-grid">
            {restaurants.map((restaurant) => (
              <article className="restaurant-admin-card" key={restaurant.id}>
                <div className="restaurant-admin-image">
                  <img
                    src={
                      restaurant.image ||
                      "https://placehold.co/600x400?text=Restaurant"
                    }
                    alt={restaurant.name}
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://placehold.co/600x400?text=Restaurant";
                    }}
                  />
                  <span className="restaurant-admin-rating">
                    ★ {Number(restaurant.rating ?? 0).toFixed(1)}
                  </span>
                </div>

                <div className="restaurant-admin-card-body">
                  <div className="restaurant-admin-card-heading">
                    <div>
                      <h3>{restaurant.name}</h3>
                      <p>
                        {restaurant.cuisine} · {restaurant.category}
                      </p>
                    </div>
                  </div>

                  <div className="restaurant-admin-meta">
                    <span>🕒 {restaurant.deliveryTime}</span>
                    <span>₹ {restaurant.price}</span>
                  </div>

                  <div className="restaurant-admin-card-actions">
                    <button
                      type="button"
                      className="restaurant-edit-btn"
                      onClick={() => handleEdit(restaurant)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="restaurant-delete-btn"
                      onClick={() => handleDelete(restaurant.id)}
                      disabled={deletingId === restaurant.id}
                    >
                      {deletingId === restaurant.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminRestaurants;
