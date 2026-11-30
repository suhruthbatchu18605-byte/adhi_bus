import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { authApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || "/";
  const promptMessage = location.state?.message || "";

  // Validation helper for email or phone
  const validateInput = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return "Please enter your Gmail / Email or 10-digit mobile number.";

    if (trimmed.includes("@")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmed)) {
        return "Please enter a valid email address (e.g. name@gmail.com).";
      }
    } else {
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(trimmed.replace(/[^0-9]/g, ""))) {
        return "Please enter a valid 10-digit mobile number.";
      }
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateInput(identifier);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!password) {
      setError("Please enter your account password.");
      return;
    }

    setLoading(true);

    try {
      const isEmail = identifier.includes("@");
      const cleanIdentifier = identifier.trim();

      const credentials = {
        email: isEmail ? cleanIdentifier : null,
        phone: !isEmail ? cleanIdentifier.replace(/[^0-9]/g, "") : null,
        password: password,
      };

      const data = await authApi.login(credentials);

      if (data && data.token) {
        login(data.user, data.token);
        setSuccess("Login successful! Redirecting...");
        setTimeout(() => {
          navigate(redirectPath, {
            replace: true,
            state: location.state?.from?.state || null,
          });
        }, 600);
      } else {
        throw new Error("Invalid response received from server.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Invalid email/phone or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Quick fill helper for presentation / testing
  const handleQuickDemo = (demoEmail, demoPass) => {
    setIdentifier(demoEmail);
    setPassword(demoPass);
    setError("");
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        {/* Brand Banner */}
        <div className="auth-header">
          <div className="auth-logo-badge">
            <span className="auth-bus-icon">🚌</span>
          </div>
          <h2>Login to ABHI BUS</h2>
          <p>Book tickets faster, track live buses, and manage your journeys</p>
        </div>

        {promptMessage && (
          <div className="alert-box alert-warning">{promptMessage}</div>
        )}
        {error && <div className="alert-box alert-error">{error}</div>}
        {success && <div className="alert-box alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="identifier">
              Gmail / Email Address or Mobile Number
            </label>
            <div className="input-field-wrapper">
              <span className="input-leading-icon">✉️</span>
              <input
                id="identifier"
                type="text"
                placeholder="e.g. pavansaimajeti@gmail.com or 9876543210"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                autoFocus
              />
            </div>
            <span className="field-hint">
              Enter your registered Gmail (name@gmail.com) or 10-digit phone
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-field-wrapper">
              <span className="input-leading-icon">🔒</span>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="btn-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? (
              <span className="btn-loading">
                <span className="spinner"></span> Logging in...
              </span>
            ) : (
              "Login to ABHI BUS"
            )}
          </button>
        </form>

        {/* Demo Accounts for instant college project verification */}
        <div className="demo-credentials-box">
          <span className="demo-title">⚡ Quick Login for Project Testing:</span>
          <div className="demo-buttons-row">
            <button
              type="button"
              className="btn-demo-pill"
              onClick={() => handleQuickDemo("pavansaimajeti@gmail.com", "password123")}
            >
              Fill: pavansaimajeti@gmail.com
            </button>
            <button
              type="button"
              className="btn-demo-pill"
              onClick={() => handleQuickDemo("suhruth07777@gmail.com", "suhruth@2007")}
            >
              Fill: suhruth07777@gmail.com
            </button>
          </div>
        </div>

        <div className="auth-footer">
          <p>
            Don't have an account?{" "}
            <Link to="/register" className="auth-link">
              Create an account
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

export default Login;
