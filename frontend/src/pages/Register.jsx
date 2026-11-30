import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../services/api";

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const { name, email, phone, password, confirmPassword } = formData;

    // Validations
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim() && !phone.trim()) {
      setError("Please provide either a Gmail / email address or phone number.");
      return;
    }

    if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        setError("Please enter a valid email format (e.g. name@gmail.com).");
        return;
      }
    }

    if (phone.trim()) {
      const cleanPhone = phone.trim().replace(/[^0-9]/g, "");
      if (cleanPhone.length !== 10) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: name.trim(),
        email: email.trim() || null,
        phone: phone.trim() ? phone.trim().replace(/[^0-9]/g, "") : null,
        password: password,
      };

      const res = await authApi.register(payload);

      setSuccess(
        res.message || "Account created successfully! Redirecting to login..."
      );
      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      console.error("Registration error:", err);
      setError(
        err.message || "Registration failed. An account with this email/phone may already exist."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-badge">
            <span className="auth-bus-icon">🚌</span>
          </div>
          <h2>Create ABHI BUS Account</h2>
          <p>Join India's favorite bus booking platform for fast bookings</p>
        </div>

        {error && <div className="alert-box alert-error">{error}</div>}
        {success && <div className="alert-box alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <div className="input-field-wrapper">
              <span className="input-leading-icon">👤</span>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="e.g. Pavan Sai"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Gmail / Email Address</label>
            <div className="input-field-wrapper">
              <span className="input-leading-icon">✉️</span>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="e.g. pavansaimajeti@gmail.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <span className="field-hint">Used for receiving official E-Tickets</span>
          </div>

          <div className="form-group">
            <label htmlFor="phone">10-Digit Mobile Number</label>
            <div className="input-field-wrapper">
              <span className="input-leading-icon">📱</span>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="e.g. 8858405555"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
            <span className="field-hint">Used for SMS booking confirmation & tracking</span>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <div className="input-field-wrapper">
              <span className="input-leading-icon">🔒</span>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="btn-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password *</label>
            <div className="input-field-wrapper">
              <span className="input-leading-icon">🔒</span>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? (
              <span className="btn-loading">
                <span className="spinner"></span> Creating Account...
              </span>
            ) : (
              "Register & Continue"
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{" "}
            <Link to="/login" className="auth-link">
              Login here
            </Link>
          </p>
          <p>
            <Link to="/" className="back-link">
              ← Return to Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
