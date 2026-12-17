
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
          <span className="hero-tag">
            FRESH FOOD • FAST DELIVERY
          </span>

          <h1>
            Good Food.
            <br />
            <span>Good Mood.</span>
          </h1>

          <p className="hero-description">
            Discover amazing restaurants, explore delicious meals
            and get your favourite food delivered fresh to your doorstep.
          </p>

          <div className="hero-actions">
            <Link to="/restaurants" className="explore-btn">
              Explore Restaurants <span>→</span>
            </Link>

            <span className="hero-note">
              Freshly prepared, happily delivered.
            </span>
          </div>

          {backendMessage && (
            <p className="backend-status" aria-live="polite">
              {backendMessage}
            </p>
          )}
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1000"
            alt="Freshly prepared delicious pizza"
          />

          <div className="hero-image-label">
            <span>🍽️</span>
            <div>
              <strong>Made with freshness</strong>
              <small>Delivered with care</small>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="section-heading">
          <span>WHY FOODIEEXPRESS?</span>
          <h2>Food delivery made better.</h2>
          <p>Everything you need for a delicious experience.</p>
        </div>

        <div className="features">
          <div className="feature-card">
            <div className="feature-icon">🚀</div>
            <h3>Fast Delivery</h3>
            <p>
              Get your favourite meals delivered right to your doorstep.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🍔</div>
            <h3>Great Restaurants</h3>
            <p>
              Explore a variety of restaurants and delicious cuisines.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3>Quality Food</h3>
            <p>
              Enjoy tasty meals prepared with care and quality ingredients.
            </p>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <div>
          <span>YOUR NEXT FAVOURITE MEAL IS WAITING</span>
          <h2>Craving something delicious?</h2>
          <p>Find your favourite food and order today.</p>
        </div>

        <Link to="/restaurants">
          Order Now →
        </Link>
      </section>

    </div>
  );
}

export default Home;
