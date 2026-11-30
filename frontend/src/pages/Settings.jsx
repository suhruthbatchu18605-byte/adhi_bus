import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authApi, bookingApi } from "../services/api";

function Settings() {
  const { user, isAuthenticated, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  // Active section tab: 'profile' | 'edit_profile' | 'password' | 'bookings' | 'notifications' | 'help' | 'about' | 'privacy' | 'terms'
  const [activeTab, setActiveTab] = useState("profile");

  // Profile Edit Form State
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  // Change Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Bookings Tab State
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");

  // Notification Preferences State
  const [notifications, setNotifications] = useState({
    smsAlerts: true,
    whatsappUpdates: true,
    emailInvoices: true,
    promoOffers: false,
  });
  const [notifSavedMsg, setNotifSavedMsg] = useState("");

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState(null);

  // Logout Modal Confirmation State
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Sync profile form when user context changes or on mount
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  // Load Bookings if user opens bookings tab
  useEffect(() => {
    if (activeTab === "bookings" && isAuthenticated) {
      loadUserBookings();
    }
  }, [activeTab, isAuthenticated]);

  const loadUserBookings = async () => {
    setBookingsLoading(true);
    setBookingsError("");
    try {
      const data = await bookingApi.getMyBookings();
      const list = Array.isArray(data) ? data : (data && data.bookings ? data.bookings : []);
      setBookings(list);
    } catch (err) {
      setBookingsError(err.message || "Unable to fetch booking history.");
    } finally {
      setBookingsLoading(false);
    }
  };

  // Profile Update Handler
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    if (!profileForm.name.trim()) {
      setProfileError("Full Name is required.");
      return;
    }

    if (!profileForm.email.trim() && !profileForm.phone.trim()) {
      setProfileError("Please provide at least an email address or mobile number.");
      return;
    }

    if (profileForm.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(profileForm.email.trim())) {
        setProfileError("Please enter a valid email address (e.g. name@gmail.com).");
        return;
      }
    }

    if (profileForm.phone.trim()) {
      const cleanPhone = profileForm.phone.replace(/[^0-9]/g, "");
      if (cleanPhone.length !== 10) {
        setProfileError("Please enter a valid 10-digit mobile number.");
        return;
      }
    }

    setProfileLoading(true);
    try {
      const payload = {
        name: profileForm.name.trim(),
        email: profileForm.email.trim() || null,
        phone: profileForm.phone.trim() ? profileForm.phone.replace(/[^0-9]/g, "") : null,
      };

      const res = await authApi.updateProfile(payload);
      updateUser(res.user);
      setProfileSuccess(res.message || "Profile updated successfully!");
      setTimeout(() => setProfileSuccess(""), 4000);
    } catch (err) {
      setProfileError(err.message || "Failed to update profile. Email/phone may already be in use.");
    } finally {
      setProfileLoading(false);
    }
  };

  // Password Change Handler
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!passwordForm.currentPassword) {
      setPasswordError("Current password is required.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await authApi.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      setPasswordSuccess(res.message || "Password changed successfully!");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setTimeout(() => setPasswordSuccess(""), 4000);
    } catch (err) {
      setPasswordError(err.message || "Failed to change password. Please check your current password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  // Notification Preferences Save
  const handleNotificationToggle = (key) => {
    setNotifications((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      setNotifSavedMsg("Notification preferences updated!");
      setTimeout(() => setNotifSavedMsg(""), 3000);
      return updated;
    });
  };

  // Confirmed Logout
  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate("/", { replace: true });
  };

  // If user is not authenticated, prompt them to log in
  if (!isAuthenticated) {
    return (
      <div className="settings-page-container">
        <div className="settings-auth-required-card">
          <div className="auth-required-icon">🔒</div>
          <h2>Authentication Required</h2>
          <p>Please log in to your ABHI BUS account to view and manage your profile settings.</p>
          <div className="auth-required-actions">
            <Link to="/login" className="btn-auth-submit btn-inline">
              Login to ABHI BUS
            </Link>
            <Link to="/" className="btn-secondary btn-inline">
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page-container">
      {/* Settings Top Header */}
      <div className="settings-header-banner">
        <div className="settings-header-text">
          <h1>Account Settings</h1>
          <p>Manage your ABHI BUS profile, security credentials, bookings & preferences</p>
        </div>
        <div className="settings-user-pill">
          <span className="user-avatar-badge">👤</span>
          <div>
            <strong>{user?.name || "Traveler"}</strong>
            <span>{user?.email || user?.phone || "Verified User"}</span>
          </div>
        </div>
      </div>

      <div className="settings-workspace-layout">
        {/* Left Side Navigation Menu */}
        <aside className="settings-sidebar-nav">
          <div className="sidebar-group-title">ACCOUNT MANAGEMENT</div>
          <button
            type="button"
            className={`settings-nav-item ${activeTab === "profile" ? "active" : ""}`}
            onClick={() => setActiveTab("profile")}
          >
            <span className="nav-icon">👤</span>
            <span className="nav-text">1. My Profile</span>
          </button>

          <button
            type="button"
            className={`settings-nav-item ${activeTab === "edit_profile" ? "active" : ""}`}
            onClick={() => setActiveTab("edit_profile")}
          >
            <span className="nav-icon">✏️</span>
            <span className="nav-text">2. Edit Profile</span>
          </button>

          <button
            type="button"
            className={`settings-nav-item ${activeTab === "password" ? "active" : ""}`}
            onClick={() => setActiveTab("password")}
          >
            <span className="nav-icon">🔒</span>
            <span className="nav-text">3. Change Password</span>
          </button>

          <button
            type="button"
            className={`settings-nav-item ${activeTab === "bookings" ? "active" : ""}`}
            onClick={() => setActiveTab("bookings")}
          >
            <span className="nav-icon">📑</span>
            <span className="nav-text">4. My Bookings</span>
          </button>

          <button
            type="button"
            className={`settings-nav-item ${activeTab === "notifications" ? "active" : ""}`}
            onClick={() => setActiveTab("notifications")}
          >
            <span className="nav-icon">🔔</span>
            <span className="nav-text">5. Notifications</span>
          </button>

          <div className="sidebar-group-title">SUPPORT & POLICIES</div>
          <button
            type="button"
            className={`settings-nav-item ${activeTab === "help" ? "active" : ""}`}
            onClick={() => setActiveTab("help")}
          >
            <span className="nav-icon">❓</span>
            <span className="nav-text">6. Help & Support</span>
          </button>

          <button
            type="button"
            className={`settings-nav-item ${activeTab === "about" ? "active" : ""}`}
            onClick={() => setActiveTab("about")}
          >
            <span className="nav-icon">ℹ️</span>
            <span className="nav-text">7. About ABHI BUS</span>
          </button>

          <button
            type="button"
            className={`settings-nav-item ${activeTab === "privacy" ? "active" : ""}`}
            onClick={() => setActiveTab("privacy")}
          >
            <span className="nav-icon">🛡️</span>
            <span className="nav-text">8. Privacy Policy</span>
          </button>

          <button
            type="button"
            className={`settings-nav-item ${activeTab === "terms" ? "active" : ""}`}
            onClick={() => setActiveTab("terms")}
          >
            <span className="nav-icon">📜</span>
            <span className="nav-text">9. Terms & Conditions</span>
          </button>

          <div className="sidebar-group-title">SESSION</div>
          <button
            type="button"
            className="settings-nav-item logout-nav-item"
            onClick={() => setShowLogoutModal(true)}
          >
            <span className="nav-icon">🚪</span>
            <span className="nav-text">10. Logout</span>
          </button>
        </aside>

        {/* Right Side Tab Content */}
        <main className="settings-main-panel">
          {/* 1. MY PROFILE */}
          {activeTab === "profile" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>My Profile</h2>
                <button
                  type="button"
                  className="btn-link-action"
                  onClick={() => setActiveTab("edit_profile")}
                >
                  Edit Information ➔
                </button>
              </div>

              <div className="profile-details-grid">
                <div className="profile-info-row">
                  <span className="info-label">Full Name</span>
                  <span className="info-value">{user?.name || "Not provided"}</span>
                </div>
                <div className="profile-info-row">
                  <span className="info-label">Email Address</span>
                  <span className="info-value">{user?.email || "Not registered"}</span>
                </div>
                <div className="profile-info-row">
                  <span className="info-label">Mobile Number</span>
                  <span className="info-value">{user?.phone || "Not registered"}</span>
                </div>
                <div className="profile-info-row">
                  <span className="info-label">User ID (Database)</span>
                  <span className="info-value badge-mono">#{user?.user_id || "Active"}</span>
                </div>
                <div className="profile-info-row">
                  <span className="info-label">Account Status</span>
                  <span className="status-badge-verified">✓ Verified & Active</span>
                </div>
                <div className="profile-info-row">
                  <span className="info-label">Primary Loyalty Tier</span>
                  <span className="status-badge-tier">⭐ ABHI BUS Gold Member</span>
                </div>
              </div>

              <div className="profile-banner-note">
                <span className="note-icon">💡</span>
                <p>
                  Keep your phone number and email current so you never miss bus live GPS tracking SMS and official E-Ticket receipts.
                </p>
              </div>
            </div>
          )}

          {/* 2. EDIT PROFILE */}
          {activeTab === "edit_profile" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>Edit Profile</h2>
                <p>Update your personal information saved in the database</p>
              </div>

              {profileSuccess && <div className="alert-box alert-success">{profileSuccess}</div>}
              {profileError && <div className="alert-box alert-error">{profileError}</div>}

              <form onSubmit={handleProfileSubmit} className="settings-form">
                <div className="form-group">
                  <label htmlFor="prof-name">Full Name *</label>
                  <div className="input-field-wrapper">
                    <span className="input-leading-icon">👤</span>
                    <input
                      id="prof-name"
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, name: e.target.value })
                      }
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="prof-email">Gmail / Email Address</label>
                  <div className="input-field-wrapper">
                    <span className="input-leading-icon">✉️</span>
                    <input
                      id="prof-email"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, email: e.target.value })
                      }
                      placeholder="e.g. pavansaimajeti@gmail.com"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="prof-phone">10-Digit Mobile Number</label>
                  <div className="input-field-wrapper">
                    <span className="input-leading-icon">📱</span>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, phone: e.target.value })
                      }
                      placeholder="e.g. 8858405555"
                    />
                  </div>
                </div>

                <div className="form-actions-row">
                  <button
                    type="submit"
                    className="btn-auth-submit btn-save"
                    disabled={profileLoading}
                  >
                    {profileLoading ? "Saving Changes..." : "Save Profile Changes"}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setActiveTab("profile")}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 3. CHANGE PASSWORD */}
          {activeTab === "password" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>Change Password</h2>
                <p>Enhance your account security by updating your password regularly</p>
              </div>

              {passwordSuccess && <div className="alert-box alert-success">{passwordSuccess}</div>}
              {passwordError && <div className="alert-box alert-error">{passwordError}</div>}

              <form onSubmit={handlePasswordSubmit} className="settings-form">
                <div className="form-group">
                  <label htmlFor="curr-pass">Current Password *</label>
                  <div className="input-field-wrapper">
                    <span className="input-leading-icon">🔒</span>
                    <input
                      id="curr-pass"
                      type={showCurrentPass ? "text" : "password"}
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value,
                        })
                      }
                      placeholder="Enter your existing password"
                      required
                    />
                    <button
                      type="button"
                      className="btn-toggle-password"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                    >
                      {showCurrentPass ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="new-pass">New Password * (Min 8 Characters)</label>
                  <div className="input-field-wrapper">
                    <span className="input-leading-icon">🔑</span>
                    <input
                      id="new-pass"
                      type={showNewPass ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      placeholder="Enter new strong password"
                      required
                    />
                    <button
                      type="button"
                      className="btn-toggle-password"
                      onClick={() => setShowNewPass(!showNewPass)}
                    >
                      {showNewPass ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="conf-pass">Confirm New Password *</label>
                  <div className="input-field-wrapper">
                    <span className="input-leading-icon">🔑</span>
                    <input
                      id="conf-pass"
                      type={showNewPass ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      placeholder="Re-enter new password"
                      required
                    />
                  </div>
                </div>

                <div className="form-actions-row">
                  <button
                    type="submit"
                    className="btn-auth-submit btn-save"
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? "Updating Password..." : "Update Password"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 4. MY BOOKINGS */}
          {activeTab === "bookings" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>Booking History</h2>
                <Link to="/my-bookings" className="btn-link-action">
                  Open Full Bookings Page ➔
                </Link>
              </div>

              {bookingsLoading && (
                <div className="loading-state">
                  <div className="spinner-large"></div>
                  <p>Loading your trips from database...</p>
                </div>
              )}

              {bookingsError && (
                <div className="alert-box alert-error">{bookingsError}</div>
              )}

              {!bookingsLoading && bookings.length === 0 && !bookingsError && (
                <div className="empty-bookings-box">
                  <span className="empty-icon">🎫</span>
                  <h3>No Bookings Yet</h3>
                  <p>You haven't booked any bus trips yet. Search and reserve your seats now!</p>
                  <Link to="/" className="btn-auth-submit btn-inline">
                    Search Buses Now
                  </Link>
                </div>
              )}

              {!bookingsLoading && bookings.length > 0 && (
                <div className="settings-bookings-list">
                  {bookings.map((b) => (
                    <div key={b.booking_id} className="settings-booking-row">
                      <div className="booking-main-meta">
                        <span className="booking-id-tag">ID: #{b.booking_id}</span>
                        <strong>{b.source} → {b.destination}</strong>
                        <span className="booking-bus-sub">{b.bus_name}</span>
                      </div>
                      <div className="booking-time-meta">
                        <span>Departure: {b.departure_time}</span>
                        <span>Date: {b.booking_date ? new Date(b.booking_date).toLocaleDateString() : "Scheduled"}</span>
                      </div>
                      <div className="booking-amount-meta">
                        <strong>₹{Math.round(b.total_amount)}</strong>
                        <span className={`booking-status-badge ${b.status?.toLowerCase()}`}>
                          {b.status || "CONFIRMED"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>Notification Preferences</h2>
                <p>Customize how and when ABHI BUS contacts you</p>
              </div>

              {notifSavedMsg && (
                <div className="alert-box alert-success">{notifSavedMsg}</div>
              )}

              <div className="notifications-toggle-list">
                <div className="notif-toggle-row">
                  <div className="notif-text">
                    <strong>SMS Booking Confirmations</strong>
                    <span>Receive instant SMS with PNR, bus number & driver details.</span>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={notifications.smsAlerts}
                      onChange={() => handleNotificationToggle("smsAlerts")}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>

                <div className="notif-toggle-row">
                  <div className="notif-text">
                    <strong>WhatsApp Trip Alerts & Live GPS Tracking</strong>
                    <span>Get live bus boarding alerts and real-time GPS location via WhatsApp.</span>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={notifications.whatsappUpdates}
                      onChange={() => handleNotificationToggle("whatsappUpdates")}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>

                <div className="notif-toggle-row">
                  <div className="notif-text">
                    <strong>Email E-Ticket Invoices</strong>
                    <span>Receive PDF boarding pass and tax invoice directly on your Gmail.</span>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={notifications.emailInvoices}
                      onChange={() => handleNotificationToggle("emailInvoices")}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>

                <div className="notif-toggle-row">
                  <div className="notif-text">
                    <strong>Promotional Discounts & Festive Offers</strong>
                    <span>Get exclusive coupon codes (like PRABHUDEVA) and holiday sale discounts.</span>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={notifications.promoOffers}
                      onChange={() => handleNotificationToggle("promoOffers")}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* 6. HELP & SUPPORT */}
          {activeTab === "help" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>Help & Support</h2>
                <p>We are here 24/7 to ensure your journeys are smooth and hassle-free</p>
              </div>

              <div className="support-channels-grid">
                <div className="support-channel-card">
                  <span className="channel-icon">📞</span>
                  <strong>24x7 Customer Helpline</strong>
                  <span className="channel-link">1800-123-4567 (Toll-Free)</span>
                  <p>Immediate phone assistance for ongoing journeys</p>
                </div>

                <div className="support-channel-card">
                  <span className="channel-icon">✉️</span>
                  <strong>Official Email Support</strong>
                  <span className="channel-link">support@abhibus.com</span>
                  <p>Resolutions for refunds, invoices & complaints within 4 hours</p>
                </div>

                <div className="support-channel-card">
                  <span className="channel-icon">💬</span>
                  <strong>Instant WhatsApp Chat</strong>
                  <span className="channel-link">+91 88584 05555</span>
                  <p>Chat with AbhiBot for quick ticket download</p>
                </div>
              </div>

              <div className="faq-section">
                <h3>Frequently Asked Questions</h3>
                <div className="faq-list">
                  <div className="faq-item">
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setExpandedFaq(expandedFaq === 1 ? null : 1)}
                    >
                      <span>How do I cancel my booking and get a refund?</span>
                      <span>{expandedFaq === 1 ? "▲" : "▼"}</span>
                    </button>
                    {expandedFaq === 1 && (
                      <div className="faq-answer">
                        Navigate to "My Bookings" page or the My Bookings tab in Settings, find your trip, and click the "Cancel Booking" button. Your seats are instantly released back to the database, and the refund is credited to your original UPI or payment method.
                      </div>
                    )}
                  </div>

                  <div className="faq-item">
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setExpandedFaq(expandedFaq === 2 ? null : 2)}
                    >
                      <span>What is the Women Zone and how does it work?</span>
                      <span>{expandedFaq === 2 ? "▲" : "▼"}</span>
                    </button>
                    {expandedFaq === 2 && (
                      <div className="faq-answer">
                        Women Zone guarantees reserved berths designated exclusively for solo female travelers and ensures male passengers cannot book adjacent sleeper berths.
                      </div>
                    )}
                  </div>

                  <div className="faq-item">
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setExpandedFaq(expandedFaq === 3 ? null : 3)}
                    >
                      <span>Do I need to carry a printed physical ticket?</span>
                      <span>{expandedFaq === 3 ? "▲" : "▼"}</span>
                    </button>
                    {expandedFaq === 3 && (
                      <div className="faq-answer">
                        No physical printout is required! You can show the SMS or the digital E-Ticket on your smartphone along with a valid government ID (Aadhaar, Driving License, or Voter ID).
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7. ABOUT ABHI BUS */}
          {activeTab === "about" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>About ABHI BUS</h2>
                <p>College Engineering Capstone Project: Online Bus Booking Platform</p>
              </div>

              <div className="about-content-body">
                <div className="about-hero-box">
                  <span className="about-badge">🎓 College Full-Stack Project</span>
                  <h3>ABHI BUS – Next Generation Bus Ticketing</h3>
                  <p>
                    ABHI BUS is an end-to-end, full-stack web application inspired by AbhiBus, engineered to deliver seamless intercity bus ticket bookings across India with real-time seat inventory, live route searches, and UPI payment reconciliation.
                  </p>
                </div>

                <div className="tech-stack-showcase">
                  <h4>Technology Architecture</h4>
                  <div className="tech-pills-grid">
                    <div className="tech-pill">
                      <strong>Frontend</strong>
                      <span>React.js + Vite</span>
                    </div>
                    <div className="tech-pill">
                      <strong>Backend</strong>
                      <span>Node.js + Express.js</span>
                    </div>
                    <div className="tech-pill">
                      <strong>Database</strong>
                      <span>PostgreSQL (pgAdmin 4)</span>
                    </div>
                    <div className="tech-pill">
                      <strong>Authentication</strong>
                      <span>JWT (JSON Web Tokens)</span>
                    </div>
                    <div className="tech-pill">
                      <strong>Security</strong>
                      <span>bcryptjs Password Hashing</span>
                    </div>
                    <div className="tech-pill">
                      <strong>Payment</strong>
                      <span>UPI Modal Simulation</span>
                    </div>
                  </div>
                </div>

                <div className="project-features-list">
                  <h4>Core Delivered Capabilities</h4>
                  <ul>
                    <li>✓ Dynamic multi-city search (Chennai, Bangalore, Hyderabad, Vijayawada, Coimbatore, Mumbai)</li>
                    <li>✓ Interactive 2-Deck seat layout with instant seat availability check</li>
                    <li>✓ Boarding & Dropping point modal selection with real pickup locations</li>
                    <li>✓ Passenger information capture & instant UPI QR payment flow</li>
                    <li>✓ Real-time PostgreSQL booking transaction & seat release upon cancellation</li>
                    <li>✓ Comprehensive account profile management & secure password changing</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* 8. PRIVACY POLICY */}
          {activeTab === "privacy" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>Privacy Policy</h2>
                <p>Last updated: November 2026</p>
              </div>

              <div className="policy-text-block">
                <h3>1. Information We Collect</h3>
                <p>
                  We collect personal information necessary to issue bus tickets, including your name, email address, mobile phone number, age, and gender. All sensitive passwords stored in our PostgreSQL database are cryptographically hashed using salted bcrypt.
                </p>

                <h3>2. Payment Data Protection</h3>
                <p>
                  ABHI BUS does not store confidential UPI PINs, credit card CVVs, or internet banking passwords. Payments are processed through secure end-to-end encrypted gateways conforming to PCI-DSS standards.
                </p>

                <h3>3. Sharing with Bus Operators</h3>
                <p>
                  Your passenger manifest details (passenger name, age, seat number, and boarding point) are shared exclusively with the certified bus operator executing your journey to ensure valid boarding verification.
                </p>

                <h3>4. Your Rights</h3>
                <p>
                  You have the right to access, review, modify, or update your personal account data at any time directly through the Edit Profile section of this Settings page.
                </p>
              </div>
            </div>
          )}

          {/* 9. TERMS & CONDITIONS */}
          {activeTab === "terms" && (
            <div className="settings-tab-card">
              <div className="tab-card-header">
                <h2>Terms & Conditions</h2>
                <p>Standard Ticket Booking & Cancellation Guidelines</p>
              </div>

              <div className="policy-text-block">
                <h3>1. Booking Confirmation & Ticket Validity</h3>
                <p>
                  A booking is confirmed once payment is verified and a unique Booking ID is generated. The E-Ticket received via email/SMS must be presented along with government-issued photo identification at the time of boarding.
                </p>

                <h3>2. Reporting Time & Boarding</h3>
                <p>
                  Passengers are advised to arrive at the chosen boarding point at least 15 minutes prior to the scheduled departure time. Bus operators are not obliged to delay departure for late-arriving passengers.
                </p>

                <h3>3. Cancellation & Refund Policy</h3>
                <p>
                  Cancellations initiated more than 24 hours prior to departure are eligible for up to a 100% fare refund (excluding service tax). Cancellations between 12 and 24 hours incur a 20% cancellation fee. Trips cancelled less than 12 hours before departure are non-refundable.
                </p>

                <h3>4. Luggage Policy</h3>
                <p>
                  Each passenger is permitted up to 15 kg of personal baggage. Flammable materials, explosives, or hazardous substances are strictly prohibited on all coaches.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="modal-backdrop">
          <div className="modal-card logout-confirm-card">
            <div className="logout-modal-icon">🚪</div>
            <h3>Confirm Logout</h3>
            <p>
              Are you sure you want to log out of your ABHI BUS account? You will need to log in again to access your bookings and profile settings.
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
    </div>
  );
}

export default Settings;
