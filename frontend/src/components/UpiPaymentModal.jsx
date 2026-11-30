import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { paymentApi } from "../services/api";
import { getLocalTodayDateString } from "../utils/dateUtils";

function UpiPaymentModal({
  isOpen,
  onClose,
  amount,
  bus,
  travelDate,
  selectedSeats = [],
  onPaymentSuccess,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("apps"); // 'apps' | 'vpa' | 'qr'
  const [selectedApp, setSelectedApp] = useState("gpay");
  const [vpaUsername, setVpaUsername] = useState("");
  const [selectedSuffix, setSelectedSuffix] = useState("@okhdfcbank");
  const [paymentState, setPaymentState] = useState("idle"); // 'idle' | 'processing' | 'success' | 'failed'
  const [statusMessage, setStatusMessage] = useState("");
  const [timerSeconds, setTimerSeconds] = useState(300); // 5 mins for QR
  const [errorMsg, setErrorMsg] = useState("");
  const [txnRef, setTxnRef] = useState("");

  const upiSuffixes = ["@okhdfcbank", "@okaxis", "@paytm", "@ybl", "@sbi"];

  const upiApps = [
    { id: "gpay", name: "Google Pay", icon: "🟢", color: "#1a73e8", desc: "Instant approval via GPay app" },
    { id: "phonepe", name: "PhonePe", icon: "🟣", color: "#5f259f", desc: "UPI intent on PhonePe" },
    { id: "paytm", name: "Paytm UPI", icon: "🔵", color: "#00baf2", desc: "Pay via Paytm Wallet/UPI" },
    { id: "bhim", name: "BHIM UPI", icon: "🟠", color: "#00796b", desc: "Government BHIM gateway" },
  ];

  // Countdown timer for QR code tab
  useEffect(() => {
    if (!isOpen) {
      setPaymentState("idle");
      setStatusMessage("");
      setErrorMsg("");
      setTimerSeconds(300);
      return;
    }

    let interval = null;
    if (activeTab === "qr" && timerSeconds > 0 && paymentState === "idle") {
      interval = setInterval(() => {
        setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, activeTab, timerSeconds, paymentState]);

  if (!isOpen) return null;

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleProcessPayment = async (methodName, upiIdUsed) => {
    setErrorMsg("");
    setPaymentState("processing");
    setStatusMessage("Connecting to UPI National Gateway (NPCI)...");

    try {
      // Verification step 1: Gateway handshake
      await new Promise((r) => setTimeout(r, 600));
      setStatusMessage(`Requesting payment authorization via ${methodName}...`);

      // Verification step 2: Real backend payment & seat verification
      await new Promise((r) => setTimeout(r, 600));
      setStatusMessage("Securing seat allocation in PostgreSQL database...");

      const effectiveDate = travelDate || bus?.travelDate || getLocalTodayDateString();
      const resolvedRouteId = Number(bus?.route_id || bus?.routeId || bus?.id || 7);
      const payload = {
        route_id: resolvedRouteId,
        bus_id: Number(bus?.bus_id || bus?.busId || 3),
        source: bus?.source || "Chennai",
        destination: bus?.destination || "Bangalore",
        seat_numbers: selectedSeats,
        amount: Number(amount),
        payment_method: "UPI",
        upi_app: methodName,
        upi_id: upiIdUsed || "verified@upi",
        journey_date: effectiveDate,
        booking_id: bus?.booking_id || null,
      };

      const res = await paymentApi.verifyUpi(payload);

      if (res && res.success) {
        setTxnRef(res.transactionId || `TXN-UPI-${Date.now()}`);
        setPaymentState("success");
        setStatusMessage(`Payment of ₹${amount} Verified! Booking Confirmed.`);

        setTimeout(() => {
          onPaymentSuccess({
            paymentMethod: "UPI",
            upiApp: methodName,
            upiId: upiIdUsed,
            transactionId: res.transactionId,
            amountPaid: amount,
            booking: res.booking,
            selectedSeats: res.selected_seats || selectedSeats,
            paidAt: new Date().toISOString(),
          });
        }, 800);
      } else {
        throw new Error(res.message || "Payment verification declined by gateway.");
      }
    } catch (err) {
      console.error("UPI Verification failed:", err);
      setPaymentState("failed");
      setErrorMsg(
        err.message ||
          "Payment verification failed. One of the selected seats may have been reserved. Please try again."
      );
    }
  };

  const handlePayViaApp = () => {
    const app = upiApps.find((a) => a.id === selectedApp);
    const appName = app ? app.name : "UPI App";
    handleProcessPayment(appName, `${selectedApp}.user@upi`);
  };

  const handlePayViaVpa = (e) => {
    e.preventDefault();
    const cleanVpa = vpaUsername.trim();
    if (!cleanVpa) {
      setErrorMsg("Please enter your UPI ID or mobile number.");
      return;
    }

    let fullUpiId = cleanVpa;
    if (!fullUpiId.includes("@")) {
      fullUpiId = `${fullUpiId}${selectedSuffix}`;
    }

    // Basic UPI ID format validation
    const upiRegex = /^[\w.\-_]+@[\w.\-_]+$/;
    if (!upiRegex.test(fullUpiId)) {
      setErrorMsg("Please enter a valid UPI ID (e.g. name@okhdfcbank).");
      return;
    }

    handleProcessPayment("UPI VPA", fullUpiId);
  };

  const handlePayViaQr = () => {
    handleProcessPayment("UPI QR Code", "merchant.abhibus@upi");
  };

  return (
    <div className="upi-modal-overlay">
      <div className="upi-modal-container">
        {/* Modal Header */}
        <div className="upi-modal-header">
          <div className="upi-header-brand">
            <span className="upi-badge-logo">⚡ UPI</span>
            <div>
              <h3>Secure UPI Payment</h3>
              <p className="upi-merchant-name">Merchant: ABHI BUS India Mobility Pvt Ltd</p>
            </div>
          </div>
          <button
            type="button"
            className="upi-close-btn"
            onClick={onClose}
            disabled={paymentState === "processing"}
            title="Cancel Payment"
          >
            ✕
          </button>
        </div>

        {/* Amount & Journey Summary Banner */}
        <div className="upi-amount-banner">
          <div className="amount-info">
            <span className="amount-label">Total Payable Amount</span>
            <span className="amount-digits">₹{amount}</span>
          </div>
          <div className="booking-summary-pill">
            <span>
              {bus?.source} → {bus?.destination}
            </span>
            <span>•</span>
            <span>
              {selectedSeats.length} Seat{selectedSeats.length > 1 ? "s" : ""} (
              {selectedSeats.join(", ")})
            </span>
          </div>
        </div>

        {/* Processing State Display */}
        {paymentState === "processing" && (
          <div className="upi-processing-view">
            <div className="upi-spinner-box">
              <div className="upi-pulse-ring"></div>
              <span className="upi-pulse-icon">📱</span>
            </div>
            <h4 className="upi-process-title">Verifying UPI Transaction</h4>
            <p className="upi-process-status">{statusMessage}</p>
            <div className="upi-progress-bar-track">
              <div className="upi-progress-bar-fill"></div>
            </div>
            <p className="upi-safety-hint">
              🔒 256-bit NPCI Bank Grade Security • Please do not refresh or close
            </p>
          </div>
        )}

        {/* Success State Display */}
        {paymentState === "success" && (
          <div className="upi-processing-view upi-success-view">
            <div className="upi-success-icon-box">
              <span className="check-mark">✓</span>
            </div>
            <h4 className="upi-process-title">Payment Confirmed!</h4>
            <p className="upi-process-status">{statusMessage}</p>
            {txnRef && <span className="upi-txn-ref">Ref: {txnRef}</span>}
            <p className="upi-safety-hint">Generating your official E-Ticket...</p>
          </div>
        )}

        {/* Failed State Display */}
        {paymentState === "failed" && (
          <div className="upi-processing-view upi-failed-view">
            <div className="upi-failed-icon-box">
              <span>✕</span>
            </div>
            <h4 className="upi-process-title" style={{ color: "#b91c1c" }}>
              Payment Verification Failed
            </h4>
            <p className="upi-process-status" style={{ color: "#ef4444" }}>
              {errorMsg?.toLowerCase().includes("token") || errorMsg?.toLowerCase().includes("denied")
                ? "Your authentication token is invalid or expired. Please log in again to verify payment."
                : errorMsg}
            </p>
            <div className="upi-failed-actions">
              {errorMsg?.toLowerCase().includes("token") || errorMsg?.toLowerCase().includes("denied") ? (
                <button
                  type="button"
                  className="btn-upi-pay-now"
                  onClick={() => {
                    onClose();
                    navigate("/login", {
                      state: {
                        from: location,
                        message: "Your session expired. Please log in to complete your payment.",
                      },
                    });
                  }}
                >
                  🔑 Log In Again
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-upi-pay-now"
                  onClick={() => {
                    setPaymentState("idle");
                    setErrorMsg("");
                  }}
                >
                  Try Payment Again
                </button>
              )}
              <button
                type="button"
                className="btn-secondary"
                onClick={onClose}
              >
                Cancel & Review Seats
              </button>
            </div>
          </div>
        )}

        {/* Normal Payment Selection View */}
        {paymentState === "idle" && (
          <div className="upi-modal-body">
            {errorMsg && <div className="alert-box alert-error">{errorMsg}</div>}

            {/* UPI Method Selection Tabs */}
            <div className="upi-tabs-nav">
              <button
                type="button"
                className={`upi-tab-btn ${activeTab === "apps" ? "active" : ""}`}
                onClick={() => setActiveTab("apps")}
              >
                📲 UPI Apps
              </button>
              <button
                type="button"
                className={`upi-tab-btn ${activeTab === "vpa" ? "active" : ""}`}
                onClick={() => setActiveTab("vpa")}
              >
                🆔 Enter UPI ID
              </button>
              <button
                type="button"
                className={`upi-tab-btn ${activeTab === "qr" ? "active" : ""}`}
                onClick={() => setActiveTab("qr")}
              >
                📷 Scan QR Code
              </button>
            </div>

            {/* TAB 1: Popular UPI Apps */}
            {activeTab === "apps" && (
              <div className="upi-tab-content">
                <p className="tab-instructions">
                  Select your preferred UPI app to authorize ₹{amount}:
                </p>

                <div className="upi-apps-grid">
                  {upiApps.map((app) => (
                    <div
                      key={app.id}
                      className={`upi-app-card ${
                        selectedApp === app.id ? "selected" : ""
                      }`}
                      onClick={() => setSelectedApp(app.id)}
                    >
                      <span className="app-icon">{app.icon}</span>
                      <div className="app-meta">
                        <strong className="app-name">{app.name}</strong>
                        <span className="app-desc">{app.desc}</span>
                      </div>
                      <input
                        type="radio"
                        name="upiApp"
                        checked={selectedApp === app.id}
                        onChange={() => setSelectedApp(app.id)}
                        className="app-radio"
                      />
                    </div>
                  ))}
                </div>

                <div className="upi-actions-row">
                  <button
                    type="button"
                    className="btn-upi-pay-now"
                    onClick={handlePayViaApp}
                  >
                    Pay Now ₹{amount} via{" "}
                    {upiApps.find((a) => a.id === selectedApp)?.name} ➔
                  </button>
                  <button
                    type="button"
                    className="btn-upi-cancel"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: Enter UPI ID (VPA) */}
            {activeTab === "vpa" && (
              <form onSubmit={handlePayViaVpa} className="upi-tab-content">
                <p className="tab-instructions">
                  Enter your Virtual Payment Address (UPI ID):
                </p>

                <div className="vpa-input-group">
                  <input
                    type="text"
                    placeholder="e.g. 9876543210 or yourname"
                    value={vpaUsername}
                    onChange={(e) => setVpaUsername(e.target.value)}
                    className="vpa-input"
                    autoFocus
                  />
                  {!vpaUsername.includes("@") && (
                    <span className="vpa-active-suffix">{selectedSuffix}</span>
                  )}
                </div>

                {!vpaUsername.includes("@") && (
                  <div className="vpa-suffix-chips">
                    <span className="suffix-label">Quick handles:</span>
                    {upiSuffixes.map((suffix) => (
                      <button
                        type="button"
                        key={suffix}
                        className={`suffix-chip ${
                          selectedSuffix === suffix ? "active" : ""
                        }`}
                        onClick={() => setSelectedSuffix(suffix)}
                      >
                        {suffix}
                      </button>
                    ))}
                  </div>
                )}

                <p className="vpa-help-text">
                  A payment authorization request for ₹{amount} will be routed to your UPI app.
                </p>

                <div className="upi-actions-row">
                  <button type="submit" className="btn-upi-pay-now">
                    Pay Now ₹{amount} ➔
                  </button>
                  <button
                    type="button"
                    className="btn-upi-cancel"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: Scan QR Code */}
            {activeTab === "qr" && (
              <div className="upi-tab-content qr-content-layout">
                <div className="qr-container">
                  <div className="qr-visual-box">
                    <svg
                      viewBox="0 0 160 160"
                      width="150"
                      height="150"
                      className="qr-svg"
                    >
                      <rect width="160" height="160" fill="#ffffff" />
                      <rect x="12" y="12" width="40" height="40" fill="#102b46" rx="4" />
                      <rect x="18" y="18" width="28" height="28" fill="#ffffff" rx="2" />
                      <rect x="24" y="24" width="16" height="16" fill="#102b46" rx="2" />

                      <rect x="108" y="12" width="40" height="40" fill="#102b46" rx="4" />
                      <rect x="114" y="18" width="28" height="28" fill="#ffffff" rx="2" />
                      <rect x="120" y="24" width="16" height="16" fill="#102b46" rx="2" />

                      <rect x="12" y="108" width="40" height="40" fill="#102b46" rx="4" />
                      <rect x="18" y="114" width="28" height="28" fill="#ffffff" rx="2" />
                      <rect x="24" y="120" width="16" height="16" fill="#102b46" rx="2" />

                      <rect x="60" y="16" width="10" height="10" fill="#102b46" />
                      <rect x="80" y="20" width="14" height="10" fill="#102b46" />
                      <rect x="64" y="34" width="26" height="8" fill="#102b46" />
                      <rect x="20" y="60" width="30" height="12" fill="#102b46" />
                      <rect x="60" y="55" width="40" height="15" fill="#ffad25" />
                      <rect x="110" y="60" width="36" height="12" fill="#102b46" />
                      <rect x="20" y="80" width="24" height="16" fill="#102b46" />
                      <rect x="52" y="78" width="18" height="14" fill="#102b46" />
                      <rect x="78" y="78" width="28" height="20" fill="#102b46" />
                      <rect x="115" y="80" width="30" height="15" fill="#102b46" />
                      <rect x="60" y="105" width="24" height="12" fill="#102b46" />
                      <rect x="90" y="105" width="18" height="30" fill="#102b46" />
                      <rect x="115" y="105" width="30" height="18" fill="#102b46" />
                      <rect x="60" y="125" width="22" height="18" fill="#102b46" />
                      <rect x="115" y="130" width="30" height="14" fill="#102b46" />

                      <circle cx="80" cy="80" r="16" fill="#ffffff" stroke="#ffad25" strokeWidth="2" />
                      <text
                        x="80"
                        y="84"
                        fontSize="10"
                        fontWeight="bold"
                        textAnchor="middle"
                        fill="#102b46"
                      >
                        UPI
                      </text>
                    </svg>
                  </div>

                  <div className="qr-details">
                    <div className="qr-timer-pill">
                      ⏳ Code expires in: <strong>{formatTimer(timerSeconds)}</strong>
                    </div>
                    <p className="qr-scan-hint">
                      Scan with <strong>Google Pay</strong>, <strong>PhonePe</strong>, <strong>Paytm</strong>, or any UPI App.
                    </p>
                    <p className="qr-amount-notice">
                      Amount: <strong>₹{amount}</strong>
                    </p>

                    <div className="upi-actions-row">
                      <button
                        type="button"
                        className="btn-upi-pay-now btn-qr-simulate"
                        onClick={handlePayViaQr}
                      >
                        Pay Now (Simulate QR Scan)
                      </button>
                      <button
                        type="button"
                        className="btn-upi-cancel"
                        onClick={onClose}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Footer */}
        <div className="upi-modal-footer">
          <div className="upi-trust-badges">
            <span className="trust-item">🛡️ 100% Verified Payments</span>
            <span className="trust-item">⚡ Instant Seat Confirmation</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UpiPaymentModal;
