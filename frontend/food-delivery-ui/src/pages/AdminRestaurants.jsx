
import { useEffect, useState } from "react";
import api from "../services/api";
function AdminRestaurants() {
    const [restaurants, setRestaurants] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");

    const emptyForm = {
        name: "",
        cuisine: "",
        category: "",
        image: "",
        rating: 0,
        deliveryTime: "",
        price: ""
    };

    const [form, setForm] = useState(emptyForm);

    const loadRestaurants = async () => {
        try {
            const response = await api.get("/restaurants");
            setRestaurants(response.data);
        } catch (error) {
            setMessage("Failed to load restaurants.");
        }
    };

    useEffect(() => {
        loadRestaurants();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await api.put(`/restaurants/${editingId}`, form);
                setMessage("Restaurant updated successfully!");
            } else {
                await api.post("/restaurants", form);
                setMessage("Restaurant added successfully!");
            }

            setForm(emptyForm);
            setEditingId(null);
            loadRestaurants();
        } catch (error) {
            setMessage(error.response?.data?.message || "Operation failed.");
        }
    };

    const handleEdit = (restaurant) => {
        setEditingId(restaurant.id);
        setForm({
            name: restaurant.name || "",
            cuisine: restaurant.cuisine || "",
            category: restaurant.category || "",
            image: restaurant.image || "",
            rating: restaurant.rating || 0,
            deliveryTime: restaurant.deliveryTime || "",
            price: restaurant.price || ""
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this restaurant?")) return;

        try {
            await api.delete(`/restaurants/${id}`);
            setMessage("Restaurant deleted successfully!");
            loadRestaurants();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Could not delete restaurant. Check whether it has food items."
            );
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    return (
        <div style={{ padding: "30px", maxWidth: "1100px", margin: "auto" }}>
            <h2>Restaurant Management</h2>

            {message && <p>{message}</p>}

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
                                marginTop: "5px"
                            }}
                        />
                    </div>
                ))}

                <button type="submit">
                    {editingId ? "Update Restaurant" : "Add Restaurant"}
                </button>

                {editingId && (
                    <button type="button" onClick={cancelEdit}>
                        Cancel
                    </button>
                )}
            </form>

            <hr />

            <h3>All Restaurants ({restaurants.length})</h3>

            {restaurants.map((restaurant) => (
                <div key={restaurant.id}
                    style={{
                        border: "1px solid #ccc",
                        padding: "15px",
                        marginBottom: "12px",
                        borderRadius: "8px"
                    }}>
                    <h3>{restaurant.name}</h3>
                    <p>{restaurant.cuisine} | {restaurant.category}</p>
                    <p>Rating: {restaurant.rating}</p>
                    <p>{restaurant.deliveryTime} | {restaurant.price}</p>

                    <button onClick={() => handleEdit(restaurant)}>
                        Edit
                    </button>

                    <button
                        onClick={() => handleDelete(restaurant.id)}
                        style={{ marginLeft: "10px" }}>
                        Delete
                    </button>
                </div>
            ))}
        </div>
    );
}

export default AdminRestaurants;
