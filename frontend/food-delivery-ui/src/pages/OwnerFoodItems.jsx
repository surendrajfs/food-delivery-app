
import { useEffect, useState } from "react";
import api from "../services/api";
import "./OwnerFoodItems.css";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  category: "",
  available: true,
};

function OwnerFoodItems() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [foodItems, setFoodItems] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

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

  const loadFoodItems = async (restaurantId = selectedRestaurant) => {
    if (!restaurantId) {
      setFoodItems([]);
      return;
    }

    setLoadingItems(true);

    try {
      const response = await api.get(
        `/food-items/restaurant/${restaurantId}`
      );

      setFoodItems(response.data);
    } catch (error) {
      setFoodItems([]);
      showMessage(
        getErrorMessage(error, "Failed to load food items."),
        "error"
      );
    } finally {
      setLoadingItems(false);
    }
  };

  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        const response = await api.get("/restaurants/owner/mine");
        setRestaurants(response.data);

        if (response.data.length > 0) {
          setSelectedRestaurant(String(response.data[0].id));
        }
      } catch (error) {
        showMessage(
          getErrorMessage(error, "Failed to load your restaurants."),
          "error"
        );
      } finally {
        setLoadingRestaurants(false);
      }
    };

    loadRestaurants();
  }, []);

  useEffect(() => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");

    if (selectedRestaurant) {
      loadFoodItems(selectedRestaurant);
    } else {
      setFoodItems([]);
    }
  }, [selectedRestaurant]);

  const selectedRestaurantName =
    restaurants.find(
      (restaurant) => String(restaurant.id) === selectedRestaurant
    )?.name || "";

  const availableCount = foodItems.filter(
    (item) => item.available
  ).length;

  const handleFormChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);

    setForm({
      name: item.name || "",
      description: item.description || "",
      price: String(item.price ?? ""),
      imageUrl: item.imageUrl || "",
      category: item.category || "",
      available: Boolean(item.available),
    });

    setMessage("");

    document
      .getElementById("owner-food-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Toggle food item availability using the dedicated PATCH endpoint
  const handleAvailabilityToggle = async (item) => {
    if (togglingId !== null || saving || deletingId !== null) {
      return;
    }

    const newAvailability = !item.available;

    setTogglingId(item.id);
    setMessage("");

    try {
      const response = await api.patch(
        `/food-items/owner/${item.id}/availability`,
        {
          available: newAvailability,
        }
      );

      const confirmedAvailability =
        response.data?.available ?? newAvailability;

      setFoodItems((previousItems) =>
        previousItems.map((foodItem) =>
          foodItem.id === item.id
            ? {
                ...foodItem,
                available: confirmedAvailability,
              }
            : foodItem
        )
      );

      showMessage(
        `${item.name} is now ${
          confirmedAvailability ? "Available" : "Unavailable"
        }.`,
        "success"
      );
    } catch (error) {
      showMessage(
        getErrorMessage(
          error,
          "Failed to update food item availability."
        ),
        "error"
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedRestaurant) {
      showMessage("Please select a restaurant.", "error");
      return;
    }

    const price = Number(form.price);

    if (!form.name.trim()) {
      showMessage("Please enter a food item name.", "error");
      return;
    }

    if (!form.description.trim()) {
      showMessage("Please enter a description.", "error");
      return;
    }

    if (!form.category.trim()) {
      showMessage("Please enter a food category.", "error");
      return;
    }

    if (!form.price || !Number.isFinite(price) || price <= 0) {
      showMessage("Please enter a valid price greater than zero.", "error");
      return;
    }

    if (form.imageUrl.trim()) {
      try {
        const imageUrl = new URL(form.imageUrl.trim());

        if (!["http:", "https:"].includes(imageUrl.protocol)) {
          throw new Error("Invalid image URL");
        }
      } catch {
        showMessage("Please enter a valid image URL.", "error");
        return;
      }
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      imageUrl: form.imageUrl.trim(),
      category: form.category.trim(),
      available: form.available,
    };

    setSaving(true);
    setMessage("");

    try {
      if (editingId) {
        await api.put(`/food-items/owner/${editingId}`, payload);
        showMessage("Food item updated successfully.", "success");
      } else {
        await api.post(
          `/food-items/owner/restaurant/${selectedRestaurant}`,
          payload
        );
        showMessage("Food item added successfully.", "success");
      }

      resetForm();
      await loadFoodItems(selectedRestaurant);
    } catch (error) {
      showMessage(
        getErrorMessage(
          error,
          editingId
            ? "Failed to update food item."
            : "Failed to add food item."
        ),
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`
    );

    if (!confirmed) return;

    setDeletingId(item.id);
    setMessage("");

    try {
      await api.delete(`/food-items/owner/${item.id}`);

      if (editingId === item.id) {
        resetForm();
      }

      showMessage("Food item deleted successfully.", "success");
      await loadFoodItems(selectedRestaurant);
    } catch (error) {
      showMessage(
        getErrorMessage(error, "Failed to delete food item."),
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loadingRestaurants) {
    return (
      <main className="owner-food-page">
        <div className="owner-food-state">
          <div className="owner-food-spinner" />
          <p>Loading your restaurants...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="owner-food-page">
      <section className="owner-food-header">
        <div>
          <span className="owner-food-eyebrow">
            RESTAURANT OWNER WORKSPACE
          </span>

          <h1>Food Item Management</h1>

          <p>
            Add, edit and manage the food menu of your assigned restaurants.
          </p>
        </div>

        <div className="owner-food-header-icon">🍽️</div>
      </section>

      {message && (
        <div
          className={`owner-food-message ${messageType}`}
          role="alert"
        >
          {message}

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {restaurants.length === 0 ? (
        <section className="owner-food-empty">
          <span>🏪</span>
          <h2>No assigned restaurants</h2>
          <p>
            Contact the administrator to get a restaurant assigned to your
            account.
          </p>
        </section>
      ) : (
        <>
          <section className="owner-food-selector">
            <div>
              <label htmlFor="owner-food-restaurant">
                Select Your Restaurant
              </label>
              <p>Choose a restaurant to manage its menu.</p>
            </div>

            <select
              id="owner-food-restaurant"
              value={selectedRestaurant}
              onChange={(event) =>
                setSelectedRestaurant(event.target.value)
              }
            >
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
          </section>

          <section className="owner-food-stats">
            <article className="owner-food-stat">
              <span>🏪</span>
              <div>
                <p>Restaurants</p>
                <h3>{restaurants.length}</h3>
              </div>
            </article>

            <article className="owner-food-stat">
              <span>🍽️</span>
              <div>
                <p>Total Food Items</p>
                <h3>{foodItems.length}</h3>
              </div>
            </article>

            <article className="owner-food-stat">
              <span>✅</span>
              <div>
                <p>Available Items</p>
                <h3>{availableCount}</h3>
              </div>
            </article>
          </section>

          <section className="owner-food-form-section" id="owner-food-form">
            <div className="owner-food-list-heading">
              <div>
                <span className="owner-food-eyebrow">
                  MENU MANAGEMENT
                </span>
                <h2>{editingId ? "Edit Food Item" : "Add New Food Item"}</h2>
                <p>
                  Restaurant: <strong>{selectedRestaurantName}</strong>
                </p>
              </div>
            </div>

            <form className="owner-food-form" onSubmit={handleSubmit}>
              <div className="owner-food-form-grid">
                <div className="owner-food-field">
                  <label htmlFor="owner-food-name">Food Name *</label>
                  <input
                    id="owner-food-name"
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                    placeholder="Example: Chicken Biryani"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="owner-food-field">
                  <label htmlFor="owner-food-category">Category *</label>
                  <input
                    id="owner-food-category"
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                    placeholder="Example: Biryani"
                    maxLength={50}
                    required
                  />
                </div>

                <div className="owner-food-field">
                  <label htmlFor="owner-food-price">Price (₹) *</label>
                  <input
                    id="owner-food-price"
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={handleFormChange}
                    placeholder="250"
                    required
                  />
                </div>

                <div className="owner-food-field">
                  <label htmlFor="owner-food-image">Image URL</label>
                  <input
                    id="owner-food-image"
                    name="imageUrl"
                    type="url"
                    value={form.imageUrl}
                    onChange={handleFormChange}
                    placeholder="https://example.com/food.jpg"
                  />
                </div>

                <div className="owner-food-field owner-food-field-full">
                  <label htmlFor="owner-food-description">
                    Description *
                  </label>
                  <textarea
                    id="owner-food-description"
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    placeholder="Describe the food item..."
                    rows="3"
                    maxLength={500}
                    required
                  />
                </div>
              </div>

              <label className="owner-food-availability">
                <input
                  type="checkbox"
                  name="available"
                  checked={form.available}
                  onChange={handleFormChange}
                />
                <span>Available for customers</span>
              </label>

              {form.imageUrl.trim() && (
                <div className="owner-food-form-preview">
                  <p>Image Preview</p>
                  <img
                    src={form.imageUrl}
                    alt="Food item preview"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                    onLoad={(event) => {
                      event.currentTarget.style.display = "block";
                    }}
                  />
                </div>
              )}

              <div className="owner-food-form-actions">
                <button
                  type="submit"
                  className="owner-food-primary-button"
                  disabled={saving || togglingId !== null || deletingId !== null}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Food Item"
                    : "Add Food Item"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="owner-food-cancel-button"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="owner-food-list-section">
            <div className="owner-food-list-heading">
              <div>
                <span className="owner-food-eyebrow">
                  YOUR RESTAURANT MENU
                </span>
                <h2>{selectedRestaurantName}</h2>
                <p>Manage the food items belonging to this restaurant.</p>
              </div>

              <span className="owner-food-count">
                {foodItems.length} Items
              </span>
            </div>

            {loadingItems ? (
              <div className="owner-food-state">
                <div className="owner-food-spinner" />
                <p>Loading food items...</p>
              </div>
            ) : foodItems.length === 0 ? (
              <div className="owner-food-empty">
                <span>🥗</span>
                <h2>No food items found</h2>
                <p>
                  Add your first menu item using the form above.
                </p>
              </div>
            ) : (
              <div className="owner-food-grid">
                {foodItems.map((item) => (
                  <article className="owner-food-card" key={item.id}>
                    <div className="owner-food-image">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} />
                      ) : (
                        <span>🍽️</span>
                      )}

                      <span
                        className={`owner-food-status ${
                          item.available ? "available" : "unavailable"
                        }`}
                      >
                        {item.available ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    <div className="owner-food-card-content">
                      <div className="owner-food-card-top">
                        <span className="owner-food-category">
                          {item.category}
                        </span>
                        <strong>
                          ₹{Number(item.price).toFixed(2)}
                        </strong>
                      </div>

                      <h3>{item.name}</h3>

                      <p className="owner-food-description">
                        {item.description}
                      </p>

                      <div className="owner-food-item-id">
                        Food Item ID: #{item.id}
                      </div>

                      <button
                        type="button"
                        className={`owner-food-toggle-button ${
                          item.available ? "is-available" : "is-unavailable"
                        }`}
                        onClick={() => handleAvailabilityToggle(item)}
                        disabled={
                          togglingId !== null ||
                          saving ||
                          deletingId !== null
                        }
                      >
                        {togglingId === item.id
                          ? "Updating..."
                          : item.available
                          ? "Mark as Unavailable"
                          : "Mark as Available"}
                      </button>

                      <div className="owner-food-card-actions">
                        <button
                          type="button"
                          className="owner-food-edit-button"
                          onClick={() => handleEdit(item)}
                          disabled={
                            saving ||
                            deletingId !== null ||
                            togglingId !== null
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="owner-food-delete-button"
                          onClick={() => handleDelete(item)}
                          disabled={
                            deletingId !== null ||
                            saving ||
                            togglingId !== null
                          }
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
        </>
      )}
    </main>
  );
}

export default OwnerFoodItems;
