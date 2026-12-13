
import { useEffect, useState } from "react";
import api from "../services/api";
function AdminFoodItems() {
    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurant, setSelectedRestaurant] = useState("");
    const [foodItems, setFoodItems] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");

    const emptyForm = {
        name: "",
        description: "",
        price: "",
        imageUrl: "",
        category: "",
        available: true
    };

    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        api.get("/restaurants")
            .then((response) => {
                setRestaurants(response.data);
                if (response.data.length > 0) {
                    setSelectedRestaurant(String(response.data[0].id));
                }
            })
            .catch(() => setMessage("Failed to load restaurants."));
    }, []);

    const loadFoodItems = async () => {
        if (!selectedRestaurant) return;

        try {
            const response = await api.get(
                `/food-items/restaurant/${selectedRestaurant}`
            );
            setFoodItems(response.data);
        } catch (error) {
            setMessage("Failed to load food items.");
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
            [name]: type === "checkbox" ? checked : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const data = {
                ...form,
                price: Number(form.price)
            };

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
            loadFoodItems();
        } catch (error) {
            setMessage(error.response?.data?.message || "Operation failed.");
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
            available: item.available
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this food item?")) return;

        try {
            await api.delete(`/food-items/${id}`);
            setMessage("Food item deleted successfully!");
            loadFoodItems();
        } catch (error) {
            setMessage(error.response?.data?.message || "Delete failed.");
        }
    };

    return (
        <div style={{ padding: "30px", maxWidth: "1100px", margin: "auto" }}>
            <h2>Food Item Management</h2>

            {message && <p>{message}</p>}

            <label>Select Restaurant</label>
            <select
                value={selectedRestaurant}
                onChange={(e) => setSelectedRestaurant(e.target.value)}
                style={{ display: "block", padding: "10px", margin: "10px 0 20px" }}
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
                                    min={field === "price" ? "0" : undefined}
                                    value={form[field]}
                                    onChange={handleChange}
                                    required
                                    style={{
                                        display: "block",
                                        width: "100%",
                                        padding: "10px",
                                        marginTop: "5px"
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

                    <button type="submit">
                        {editingId ? "Update Food Item" : "Add Food Item"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditingId(null);
                                setForm(emptyForm);
                            }}>
                            Cancel
                        </button>
                    )}
                </form>
            )}

            <hr />

            <h3>Food Items ({foodItems.length})</h3>

            {foodItems.map((item) => (
                <div key={item.id}
                    style={{
                        border: "1px solid #ccc",
                        padding: "15px",
                        marginBottom: "12px",
                        borderRadius: "8px"
                    }}>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <p>Price: ₹{item.price}</p>
                    <p>Category: {item.category}</p>
                    <p>Status: {item.available ? "Available" : "Unavailable"}</p>

                    <button onClick={() => handleEdit(item)}>
                        Edit
                    </button>

                    <button
                        onClick={() => handleDelete(item.id)}
                        style={{ marginLeft: "10px" }}>
                        Delete
                    </button>
                </div>
            ))}
        </div>
    );
}

export default AdminFoodItems;
