
import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminFoodItems.css";

function AdminFoodItems() {
  const emptyForm = {
    name: "",
    description: "",
    price: "",
    imageUrl: "",
    category: "",
    available: true,
  };

  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [foodItems, setFoodItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const getErrorMessage = (error, fallback) => {
    const data = error.response?.data;

    return typeof data === "string"
      ? data
      : data?.message || fallback;
  };

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        const response = await api.get("/restaurants");
        setRestaurants(response.data);

        if (response.data.length > 0) {
          setSelectedRestaurant(String(response.data[0].id));
        }
      } catch (error) {
        showMessage(
          getErrorMessage(error, "Failed to load restaurants."),
          "error"
        );
      } finally {
        setLoadingRestaurants(false);
      }
    };

    loadRestaurants();
  }, []);

  const loadFoodItems = async () => {
    if (!selectedRestaurant) {
      setFoodItems([]);
      return;
    }

    setLoadingItems(true);

    try {
      const response = await api.get(
        `/food-items/restaurant/${selectedRestaurant}`
      );
      setFoodItems(response.data);
    } catch (error) {
      showMessage(
        getErrorMessage(error, "Failed to load food items."),
        "error"
      );
    } finally {
      setLoadingItems(false);
    }
  };

  useEffect(() => {
    loadFoodItems();
    setEditingId(null);
    setForm(emptyForm);
  }, [selectedRestaurant]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const description = form.description.trim();
    const category = form.category.trim();
    const imageUrl = form.imageUrl.trim();
    const price = Number(form.price);

    if (!name || !description || !category || !imageUrl) {
      showMessage("Please fill in all required fields.", "error");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      showMessage("Price must be greater than zero.", "error");
      return;
    }

    if (!/^https?:\/\/\S+$/i.test(imageUrl)) {
      showMessage("Please enter a valid image URL.", "error");
      return;
    }

    const data = {
      ...form,
      name,
      description,
      category,
      imageUrl,
      price,
    };

    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/food-items/${editingId}`, data);
        showMessage("Food item updated successfully!");
      } else {
        await api.post(
          `/food-items/restaurant/${selectedRestaurant}`,
          data
        );
        showMessage("Food item added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadFoodItems();
    } catch (error) {
      showMessage(
        getErrorMessage(error, "Food item operation failed."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);

    setForm({
      name: item.name || "",
      description: item.description || "",
      price: item.price ?? "",
      imageUrl: item.imageUrl || "",
      category: item.category || "",
      available: item.available,
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this food item?")) return;

    setDeletingId(id);
    setMessage("");

    try {
      await api.delete(`/food-items/${id}`);
      showMessage("Food item deleted successfully!");
      await loadFoodItems();
    } catch (error) {
      showMessage(
        getErrorMessage(error, "Food item delete failed."),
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

  const selectedRestaurantName =
    restaurants.find(
      (restaurant) => String(restaurant.id) === selectedRestaurant
    )?.name || "";

  return (
    <main className="admin-food-page">
      <section className="admin-food-header">
        <div>
          <span className="admin-food-eyebrow">FOODIEEXPRESS ADMIN</span>
          <h1>Food Item Management</h1>
          <p>
            Manage your menu, update food details and control item availability.
          </p>
        </div>

        <div className="admin-food-header-icon" aria-hidden="true">
          🍽️
        </div>
      </section>

      {message && (
        <div
          className={`admin-food-message ${
            messageType === "error" ? "error" : "success"
          }`}
          role="status"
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

      {loadingRestaurants ? (
        <div className="admin-food-state">
          <div className="admin-food-spinner" />
          <p>Loading restaurants...</p>
        </div>
      ) : restaurants.length === 0 ? (
        <div className="admin-food-empty">
          <span>🏪</span>
          <h2>No restaurants found</h2>
          <p>Add a restaurant before managing its food items.</p>
          <a href="/admin/restaurants">Go to Restaurant Management</a>
        </div>
      ) : (
        <>
          <section className="admin-food-restaurant-selector">
            <div>
              <label htmlFor="food-restaurant">Select Restaurant</label>
              <p>Choose the restaurant whose menu you want to manage.</p>
            </div>

            <select
              id="food-restaurant"
              value={selectedRestaurant}
              onChange={(e) => setSelectedRestaurant(e.target.value)}
            >
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
          </section>

          {selectedRestaurant && (
            <section className="admin-food-form-section">
              <div className="admin-food-section-heading">
                <div>
                  <span className="admin-food-eyebrow">
                    {editingId ? "UPDATE MENU" : "BUILD YOUR MENU"}
                  </span>
                  <h2>{editingId ? "Edit Food Item" : "Add New Food Item"}</h2>
                  <p>
                    {editingId
                      ? "Update the details of this menu item."
                      : `Add a delicious item to ${selectedRestaurantName}.`}
                  </p>
                </div>

                {editingId && (
                  <span className="admin-food-edit-label">Editing item</span>
                )}
              </div>

              <form className="admin-food-form" onSubmit={handleSubmit}>
                <div className="admin-food-form-grid">
                  <div className="admin-food-field">
                    <label htmlFor="food-name">Food Name *</label>
                    <input
                      id="food-name"
                      name="name"
                      type="text"
                      placeholder="e.g. Premium Chicken Biryani"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="admin-food-field">
                    <label htmlFor="food-category">Category *</label>
                    <input
                      id="food-category"
                      name="category"
                      type="text"
                      placeholder="e.g. Biryani"
                      value={form.category}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="admin-food-field">
                    <label htmlFor="food-price">Price (₹) *</label>
                    <input
                      id="food-price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="e.g. 250"
                      value={form.price}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="admin-food-field">
                    <label htmlFor="food-image">Image URL *</label>
                    <input
                      id="food-image"
                      name="imageUrl"
                      type="url"
                      placeholder="https://example.com/food.jpg"
                      value={form.imageUrl}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="admin-food-field admin-food-description-field">
                    <label htmlFor="food-description">Description *</label>
                    <textarea
                      id="food-description"
                      name="description"
                      rows="4"
                      placeholder="Describe the food item..."
                      value={form.description}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="admin-food-field admin-food-availability-field">
                    <span className="admin-food-label">Availability</span>
                    <label className="admin-food-toggle">
                      <input
                        type="checkbox"
                        name="available"
                        checked={form.available}
                        onChange={handleChange}
                      />
                      <span className="admin-food-toggle-track" />
                      <span>
                        {form.available ? "Available for customers" : "Unavailable"}
                      </span>
                    </label>
                    <p>Control whether customers can order this item.</p>
                  </div>
                </div>

                {form.imageUrl.trim() &&
                  /^https?:\/\/\S+$/i.test(form.imageUrl.trim()) && (
                    <div className="admin-food-preview">
                      <span>IMAGE PREVIEW</span>
                      <img
                        src={form.imageUrl}
                        alt="Food item preview"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        onLoad={(e) => {
                          e.currentTarget.style.display = "block";
                        }}
                      />
                    </div>
                  )}

                <div className="admin-food-form-actions">
                  <button
                    type="submit"
                    className="admin-food-primary-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Food Item"
                        : "＋ Add Food Item"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      className="admin-food-secondary-btn"
                      onClick={cancelEdit}
                      disabled={saving}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}
        </>
      )}

      <section className="admin-food-list-section">
        <div className="admin-food-list-heading">
          <div>
            <span className="admin-food-eyebrow">YOUR RESTAURANT MENU</span>
            <h2>Food Items</h2>
          </div>

          <span className="admin-food-count">
            {foodItems.length} {foodItems.length === 1 ? "item" : "items"}
          </span>
        </div>

        {loadingItems ? (
          <div className="admin-food-state">
            <div className="admin-food-spinner" />
            <p>Loading food items...</p>
          </div>
        ) : foodItems.length === 0 ? (
          <div className="admin-food-empty">
            <span>🥗</span>
            <h2>No food items yet</h2>
            <p>Add your first food item using the form above.</p>
          </div>
        ) : (
          <div className="admin-food-grid">
            {foodItems.map((item) => (
              <article className="admin-food-card" key={item.id}>
                <div className="admin-food-card-image">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span>🍽️</span>
                  )}

                  <span
                    className={`admin-food-status ${
                      item.available ? "available" : "unavailable"
                    }`}
                  >
                    {item.available ? "Available" : "Unavailable"}
                  </span>
                </div>

                <div className="admin-food-card-content">
                  <div className="admin-food-card-topline">
                    <span className="admin-food-category">{item.category}</span>
                    <strong>₹{Number(item.price).toFixed(2)}</strong>
                  </div>

                  <h3>{item.name}</h3>
                  <p className="admin-food-description">
                    {item.description}
                  </p>

                  <div className="admin-food-card-actions">
                    <button
                      type="button"
                      className="admin-food-edit-btn"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="admin-food-delete-btn"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                    >
                      {deletingId === item.id ? "Deleting..." : "Delete"}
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

export default AdminFoodItems;
