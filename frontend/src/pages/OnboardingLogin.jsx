import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

function OnboardingLogin({ onDismiss }) {
  // Show login form directly so user is asked for login details first
  const [showLoginSheet, setShowLoginSheet] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [hasReferral, setHasReferral] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSkip = () => {
    sessionStorage.setItem("abhibus_dismissed_onboarding", "true");
    if (onDismiss) {
      onDismiss();
    } else {
      navigate("/");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");
      const demoUser = {
        name: "Pavan Sai Majeti",
        email: "pavansaimajeti@gmail.com",
        phone: "8858405555",
      };
      const res = await authApi.googleLogin(demoUser);
      if (res && res.token) {
        login(res.user, res.token);
        if (onDismiss) onDismiss();
        else navigate("/");
      }
    } catch (e) {
      console.error("Google login failed:", e);
      setError(e.message || "Failed to authenticate with Google. Please use standard login.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!identifier.trim()) {
      setError("Please enter your Mobile Number or Gmail address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const isEmail = identifier.includes("@");

      if (isEmail) {
        // Correct Gmail / email format check
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(identifier.trim())) {
          setError("Please enter your Gmail / Email in valid format (e.g. yourname@gmail.com).");
          setLoading(false);
          return;
        }
      } else {
        // Mobile number check: 10 digits
        const phoneClean = identifier.trim().replace(/[^0-9]/g, "");
        if (phoneClean.length < 10) {
          setError("Please enter a valid 10-digit mobile number or full Gmail address.");
          setLoading(false);
          return;
        }
      }

      if (isRegistering) {
        if (!name.trim()) {
          setError("Please enter your Full Name.");
          setLoading(false);
          return;
        }
        if (password.length < 8) {
          setError("Password must be at least 8 characters long.");
          setLoading(false);
          return;
        }

        const regData = {
          name: name.trim(),
          email: isEmail ? identifier.trim() : null,
          phone: !isEmail ? identifier.trim() : null,
          password: password,
        };

        await authApi.register(regData);
        setSuccess("Account registered! Logging you in...");

        const loginRes = await authApi.login({
          email: isEmail ? identifier.trim() : null,
          phone: !isEmail ? identifier.trim() : null,
          password: password,
        });

        if (loginRes.token) {
          login(loginRes.user, loginRes.token);
          setTimeout(() => {
            if (onDismiss) onDismiss();
            else navigate("/");
          }, 600);
        }
      } else {
        // Direct Login
        const credentials = {
          email: isEmail ? identifier.trim() : null,
          phone: !isEmail ? identifier.trim() : null,
          password: password,
        };

        const loginRes = await authApi.login(credentials);
        if (loginRes && loginRes.token) {
          login(loginRes.user, loginRes.token);
          setSuccess("Login successful! Welcome to AbhiBus.");
          setTimeout(() => {
            if (onDismiss) onDismiss();
            else navigate("/");
          }, 500);
        }
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError(err.message || "Invalid login credentials. Please check password and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding-screen-wrapper">
      {/* Top Status Bar & Skip */}
      <div className="app-status-bar">
        <span className="status-time">2:19</span>
        <div className="status-brand-pill">
          <span>🚌 abhibus</span>
        </div>
        <button type="button" onClick={handleSkip} className="btn-skip-onboarding">
          Skip & Explore →
        </button>
      </div>

      <div className="onboarding-split-layout">
        {/* Left / Top Side: Live Bus Tracking & Map Mockup */}
        <div className="tracking-hero-header">
          <h1>Live Bus tracking</h1>
          <p>to never miss your bus</p>

          <div className="live-map-phone-mockup">
            <div className="mockup-header-bar">
              <span>✕ Track Your Bus</span>
              <span className="btn-mockup-share">➦ Share</span>
            </div>

            <div className="mockup-map-graphic">
              <div className="map-coastline"></div>
              <div className="map-route-line"></div>

              <div className="map-pin bus-moving">
                <span className="pin-bus-icon">🚌</span>
                <span className="pin-label">Karimnagar</span>
              </div>

              <div className="map-pin transit-1">
                <span className="dot-radar"></span>
                <span className="pin-label">Vijayawada</span>
              </div>

              <div className="map-pin transit-2">
                <span className="pin-label">Tirupati</span>
              </div>

              <div className="map-pin destination">
                <span className="pin-marker-dest">📍</span>
                <span className="pin-label dest-label">Bengaluru / Chennai</span>
              </div>
            </div>

            <div className="running-status-preview">
              <div className="status-title-row">
                <span className="status-chip-on-time">● On Time</span>
                <span className="status-eta">Next stop: 20m</span>
              </div>
              <div className="timeline-preview">
                <div className="t-node active">
                  <span className="t-circle green"></span>
                  <div>
                    <strong className="stop-name">Miyapur</strong>
                    <span className="stop-sub">Near Pillar No.601 • 22:15</span>
                  </div>
                </div>
                <div className="t-node next">
                  <span className="t-circle red"></span>
                  <div>
                    <strong className="stop-name">KPHTB</strong>
                    <span className="stop-sub">Scheduled 23:35</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right / Bottom Side: Direct Login Details Form */}
        <div className="onboarding-login-form-container">
          <div className="abhibus-login-direct-card">
            <div className="sheet-header">
              <h2>{isRegistering ? "Register with Gmail / Phone" : "Login in to AbhiBus"}</h2>
            </div>

            {error && <div className="abhibus-alert alert-error">{error}</div>}
            {success && <div className="abhibus-alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit} className="sheet-form">
              {isRegistering && (
                <div className="input-field-card">
                  <label className="input-lbl">Full Name *</label>
                  <input
                    type="text"
                    placeholder="Enter Your Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="input-field-card">
                <label className="input-lbl">Gmail or Mobile Number *</label>
                <input
                  type="text"
                  placeholder="e.g. user@gmail.com or 9876543210"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="input-field-card">
                <label className="input-lbl">Password *</label>
                <input
                  type="password"
                  placeholder="Enter your password (min 8 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="referral-toggle-row">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={hasReferral}
                    onChange={(e) => setHasReferral(e.target.checked)}
                  />
                  <span className="checkmark"></span>
                  <span className="checkbox-label">Have a referral code?</span>
                </label>
              </div>

              {hasReferral && (
                <div className="input-field-card referral-input">
                  <input
                    type="text"
                    placeholder="Enter Referral Code (e.g. ABHI50)"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn-abhibus-login-cta"
                disabled={loading}
              >
                {loading
                  ? "Verifying details..."
                  : isRegistering
                  ? "Create Account & Login"
                  : "Login with Password / OTP"}
              </button>

              <div className="divider-text">
                <span>Sign in with</span>
              </div>

              <button
                type="button"
                className="btn-google-signin"
                onClick={handleGoogleLogin}
              >
                <svg className="google-icon" viewBox="0 0 24 24" width="20" height="20">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="auth-toggle-prompt">
                {isRegistering ? (
                  <p>
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="btn-text-link"
                      onClick={() => setIsRegistering(false)}
                    >
                      Login here
                    </button>
                  </p>
                ) : (
                  <p>
                    Don't have an account?{" "}
                    <button
                      type="button"
                      className="btn-text-link"
                      onClick={() => setIsRegistering(true)}
                    >
                      Register with Gmail / Phone
                    </button>
                  </p>
                )}
              </div>

              <p className="terms-notice">
                By Logging in, you agree to our{" "}
                <span className="link-terms">T&C</span> and{" "}
                <span className="link-terms">Privacy Policy</span>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OnboardingLogin;
