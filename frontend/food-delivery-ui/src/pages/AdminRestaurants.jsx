
import { useEffect, useState } from "react";
import api from "../services/api";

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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const getErrorMessage = (error, fallback) => {
    const data = error.response?.data;
    return typeof data === "string"
      ? data
      : data?.message || fallback;
  };

  const loadRestaurants = async () => {
    setLoading(true);

    try {
      const response = await api.get("/restaurants");
      setRestaurants(response.data);
      setMessage("");
    } catch (error) {
      setMessage(getErrorMessage(error, "Failed to load restaurants."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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
      setMessage("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      setMessage("Rating must be between 0 and 5.");
      return;
    }

    if (form.image.trim() && !/^https?:\/\/\S+$/i.test(form.image.trim())) {
      setMessage("Please enter a valid image URL.");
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
        setMessage("Restaurant updated successfully!");
      } else {
        await api.post("/restaurants", data);
        setMessage("Restaurant added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadRestaurants();
    } catch (error) {
      setMessage(getErrorMessage(error, "Restaurant operation failed."));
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
    if (!window.confirm("Delete this restaurant?")) return;

    setDeletingId(id);
    setMessage("");

    try {
      await api.delete(`/restaurants/${id}`);
      setMessage("Restaurant deleted successfully!");
      await loadRestaurants();
    } catch (error) {
      setMessage(
        getErrorMessage(
          error,
          "Could not delete restaurant. Check whether it has food items."
        )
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

  return (
    <div style={{ padding: "30px", maxWidth: "1100px", margin: "auto" }}>
      <h2>Restaurant Management</h2>

      {message && <p role="status">{message}</p>}

      <form onSubmit={handleSubmit}>
        <h3>{editingId ? "Edit Restaurant" : "Add Restaurant"}</h3>

        {Object.keys(emptyForm).map((field) => (
          <div key={field} style={{ marginBottom: "12px" }}>
            <label>{field}</label>
            <input
              name={field}
              type={field === "rating" ? "number" : "text"}
              step={field === "rating" ? "0.1" : undefined}
              min={field === "rating" ? "0" : undefined}
              max={field === "rating" ? "5" : undefined}
              value={form[field]}
              onChange={handleChange}
              required={field !== "rating"}
              style={{
                display: "block",
                width: "100%",
                padding: "10px",
                marginTop: "5px",
              }}
            />
          </div>
        ))}

        <button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : editingId
              ? "Update Restaurant"
              : "Add Restaurant"}
        </button>

        {editingId && (
          <button type="button" onClick={cancelEdit} disabled={saving}>
            Cancel
          </button>
        )}
      </form>

      <hr />

      <h3>All Restaurants ({restaurants.length})</h3>

      {loading ? (
        <p>Loading restaurants...</p>
      ) : restaurants.length === 0 ? (
        <p>No restaurants available.</p>
      ) : (
        restaurants.map((restaurant) => (
          <div
            key={restaurant.id}
            style={{
              border: "1px solid #ccc",
              padding: "15px",
              marginBottom: "12px",
              borderRadius: "8px",
            }}
          >
            <h3>{restaurant.name}</h3>
            <p>{restaurant.cuisine} | {restaurant.category}</p>
            <p>Rating: {restaurant.rating}</p>
            <p>{restaurant.deliveryTime} | {restaurant.price}</p>

            <button onClick={() => handleEdit(restaurant)}>
              Edit
            </button>

            <button
              onClick={() => handleDelete(restaurant.id)}
              disabled={deletingId === restaurant.id}
              style={{ marginLeft: "10px" }}
            >
              {deletingId === restaurant.id ? "Deleting..." : "Delete"}
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminRestaurants;
