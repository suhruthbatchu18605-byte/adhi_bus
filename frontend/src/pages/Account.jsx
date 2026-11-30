import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AbhiBusBottomNav from "../components/AbhiBusBottomNav";

function Account() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/onboarding");
  };

  return (
    <div className="tab-page-container">
      <header className="simple-page-header">
        <h2>👤 My Account</h2>
      </header>

      <main className="tab-page-body">
        {/* Profile Card */}
        <div className="profile-hero-card">
          <div className="profile-avatar-circle">
            <span>{user?.name ? user.name.charAt(0).toUpperCase() : "👤"}</span>
          </div>
          <div className="profile-text-meta">
            <h3>{user?.name || "Pavan Sai Majeti"}</h3>
            <p>{user?.email || "pavansaimajeti@gmail.com"}</p>
            <p className="phone-line">{user?.phone || "+91 8858405555"}</p>
          </div>
        </div>

        {/* Menu Options */}
        <div className="account-options-list">
          <Link to="/my-bookings" className="account-opt-item">
            <span className="opt-icon">📑</span>
            <div className="opt-text">
              <strong>My Bookings</strong>
              <span>View tickets, cancellation & refunds</span>
            </div>
            <span className="arrow-muted">&gt;</span>
          </Link>

          <Link to="/abhicash" className="account-opt-item">
            <span className="opt-icon">💰</span>
            <div className="opt-text">
              <strong>Abhicash Wallet</strong>
              <span>Check promotional balance</span>
            </div>
            <span className="arrow-muted">&gt;</span>
          </Link>

          <div
            className="account-opt-item"
            onClick={() => alert("Referral link copied! Share with friends to earn ₹150.")}
          >
            <span className="opt-icon">🎁</span>
            <div className="opt-text">
              <strong>Refer & Earn</strong>
              <span>Earn ₹150 on every friend signup</span>
            </div>
            <span className="arrow-muted">&gt;</span>
          </div>

          <Link to="/help" className="account-opt-item">
            <span className="opt-icon">💬</span>
            <div className="opt-text">
              <strong>Help & Support</strong>
              <span>24x7 Customer Care</span>
            </div>
            <span className="arrow-muted">&gt;</span>
          </Link>
        </div>

        {/* Logout or Login button */}
        <div className="account-logout-action">
          {isAuthenticated ? (
            <button
              type="button"
              className="btn-abhibus-logout"
              onClick={handleLogout}
            >
              Logout from AbhiBus
            </button>
          ) : (
            <Link to="/onboarding" className="btn-abhibus-login-cta">
              Login to Your Account
            </Link>
          )}
        </div>
      </main>

      <AbhiBusBottomNav />
    </div>
  );
}

export default Account;
