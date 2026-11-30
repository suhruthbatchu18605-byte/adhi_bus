import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleBusTicketsClick = (e) => {
    e.preventDefault();
    if (location.pathname === "/") {
      const searchEl = document.getElementById("search");
      if (searchEl) {
        searchEl.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate("/");
      setTimeout(() => {
        const searchEl = document.getElementById("search");
        if (searchEl) {
          searchEl.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
    }
  };

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <Link to="/" className="brand-logo">
            <span className="logo-icon">🚌</span>
            <div className="brand-text-col">
              <span className="logo-text">ABHI BUS</span>
              <span className="logo-tagline">College Ticket Portal</span>
            </div>
          </Link>
        </div>

        <nav className="nav-links">
          <Link to="/" className="nav-link">
            <span>🏠</span> Home
          </Link>
          <button
            type="button"
            onClick={handleBusTicketsClick}
            className="nav-link nav-btn-link"
          >
            <span>🎫</span> Bus Tickets
          </button>
          <Link to="/my-bookings" className="nav-link">
            <span>📑</span> My Bookings
          </Link>
          {isAuthenticated && (
            <Link to="/settings" className="nav-link">
              <span>⚙️</span> Settings
            </Link>
          )}
        </nav>

        <div className="nav-auth">
          {isAuthenticated ? (
            <div className="user-profile">
              <Link to="/settings" className="user-greeting" title="Manage Account & Settings">
                👤 {user?.name || "Traveler"}
              </Link>
              <Link to="/settings" className="btn-settings-nav" title="Settings">
                ⚙️
              </Link>
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="btn-logout"
                title="Log out of ABHI BUS"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn-login">
                Login
              </Link>
              <Link to="/register" className="btn-register">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Global Navbar Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="modal-backdrop">
          <div className="modal-card logout-confirm-card">
            <div className="logout-modal-icon">🚪</div>
            <h3>Confirm Logout</h3>
            <p>
              Are you sure you want to log out of your ABHI BUS account? You will need to log in again to book tickets and manage your profile.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-danger"
                onClick={handleConfirmLogout}
              >
                Yes, Log Out
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
