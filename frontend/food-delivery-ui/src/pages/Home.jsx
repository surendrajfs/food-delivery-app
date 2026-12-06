
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

function Home() {
  const [backendMessage, setBackendMessage] = useState("");

useEffect(() => {
  api.get("/test")
    .then((response) => {
      setBackendMessage(response.data);
    })
    .catch((error) => {
      console.error("Backend connection failed:", error);
      setBackendMessage("Backend connection failed!");
    });
}, []);
  return (
    <div className="home">

      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">DELIVERY AT YOUR DOORSTEP</span>

          <h1>
            Delicious Food,
            <br />
            <span>Delivered Fast.</span>
          </h1>
          <p>{backendMessage}</p>

          <p>
            Discover the best restaurants around you and enjoy
            your favourite meals delivered fresh to your doorstep.
          </p>

          <Link to="/restaurants" className="explore-btn">
            Explore Restaurants →
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800"
            alt="Delicious pizza"
          />
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <h3>🚀 Fast Delivery</h3>
          <p>Fresh food delivered to your doorstep.</p>
        </div>

        <div className="feature-card">
          <h3>🍔 Best Restaurants</h3>
          <p>Discover delicious meals from great restaurants.</p>
        </div>

        <div className="feature-card">
          <h3>⭐ Quality Food</h3>
          <p>Enjoy quality meals and a great experience.</p>
        </div>
      </section>

    </div>
    
  );
}

export default Home;
