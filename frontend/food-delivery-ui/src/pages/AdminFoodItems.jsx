
import { useEffect, useState } from "react";
import api from "../services/api";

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

  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        const response = await api.get("/restaurants");
        setRestaurants(response.data);

        if (response.data.length > 0) {
          setSelectedRestaurant(String(response.data[0].id));
        }
      } catch (error) {
        setMessage(getErrorMessage(error, "Failed to load restaurants."));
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
      setMessage(getErrorMessage(error, "Failed to load food items."));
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

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const description = form.description.trim();
    const category = form.category.trim();
    const price = Number(form.price);

    if (!name || !description || !category || !form.imageUrl.trim()) {
      setMessage("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setMessage("Price must be greater than zero.");
      return;
    }

    if (!/^https?:\/\/\S+$/i.test(form.imageUrl.trim())) {
      setMessage("Please enter a valid image URL.");
      return;
    }

    const data = {
      ...form,
      name,
      description,
      category,
      imageUrl: form.imageUrl.trim(),
      price,
    };

    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/food-items/${editingId}`, data);
        setMessage("Food item updated successfully!");
      } else {
        await api.post(
          `/food-items/restaurant/${selectedRestaurant}`,
          data
        );
        setMessage("Food item added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadFoodItems();
    } catch (error) {
      setMessage(getErrorMessage(error, "Food item operation failed."));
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
      setMessage("Food item deleted successfully!");
      await loadFoodItems();
    } catch (error) {
      setMessage(getErrorMessage(error, "Food item delete failed."));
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
      <h2>Food Item Management</h2>

      {message && <p role="status">{message}</p>}

      {loadingRestaurants ? (
        <p>Loading restaurants...</p>
      ) : restaurants.length === 0 ? (
        <p>No restaurants found. Add a restaurant first.</p>
      ) : (
        <>
          <label>Select Restaurant</label>
          <select
            value={selectedRestaurant}
            onChange={(e) => setSelectedRestaurant(e.target.value)}
            style={{
              display: "block",
              padding: "10px",
              margin: "10px 0 20px",
            }}
          >
            {restaurants.map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
          </select>

          {selectedRestaurant && (
            <form onSubmit={handleSubmit}>
              <h3>{editingId ? "Edit Food Item" : "Add Food Item"}</h3>

              {["name", "description", "price", "imageUrl", "category"].map(
                (field) => (
                  <div key={field} style={{ marginBottom: "12px" }}>
                    <label>{field}</label>
                    <input
                      name={field}
                      type={field === "price" ? "number" : "text"}
                      step={field === "price" ? "0.01" : undefined}
                      min={field === "price" ? "0.01" : undefined}
                      value={form[field]}
                      onChange={handleChange}
                      required
                      style={{
                        display: "block",
                        width: "100%",
                        padding: "10px",
                        marginTop: "5px",
                      }}
                    />
                  </div>
                )
              )}

              <label>
                <input
                  type="checkbox"
                  name="available"
                  checked={form.available}
                  onChange={handleChange}
                />
                Available
              </label>

              <br /><br />

              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Food Item"
                    : "Add Food Item"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </form>
          )}
        </>
      )}

      <hr />

      <h3>Food Items ({foodItems.length})</h3>

      {loadingItems ? (
        <p>Loading food items...</p>
      ) : foodItems.length === 0 ? (
        <p>No food items available for this restaurant.</p>
      ) : (
        foodItems.map((item) => (
          <div
            key={item.id}
            style={{
              border: "1px solid #ccc",
              padding: "15px",
              marginBottom: "12px",
              borderRadius: "8px",
            }}
          >
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <p>Price: ₹{item.price}</p>
            <p>Category: {item.category}</p>
            <p>Status: {item.available ? "Available" : "Unavailable"}</p>

            <button onClick={() => handleEdit(item)}>Edit</button>

            <button
              onClick={() => handleDelete(item.id)}
              disabled={deletingId === item.id}
              style={{ marginLeft: "10px" }}
            >
              {deletingId === item.id ? "Deleting..." : "Delete"}
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminFoodItems;
