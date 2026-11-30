import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { bookingApi } from "../services/api";
import UpiPaymentModal from "../components/UpiPaymentModal";
import BoardingPointsModal from "../components/BoardingPointsModal";
import { formatDisplayDate, getLocalTodayDateString } from "../utils/dateUtils";

function PassengerDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  // Retrieve any draft stored during active selection to survive reloads or login redirects
  const savedDraft = (() => {
    try {
      const stored = sessionStorage.getItem("abhibus_booking_draft");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  const rawState = location.state || savedDraft || {};

  const {
    bus = {
      route_id: 7,
      bus_id: 3,
      bus_name: "ABHI BUS Express",
      source: "Chennai",
      destination: "Bangalore",
      departure_time: "06:00 AM",
      fare: 500,
      bus_type: "AC Sleeper",
    },
    travelDate = rawState.travelDate || bus?.travelDate || localStorage.getItem("abhi_bus_travel_date") || getLocalTodayDateString(),
    selectedSeats = rawState.selectedSeats || ["1A"],
    totalAmount = rawState.totalAmount || 500,
    boardingPoint = rawState.boardingPoint || null,
    droppingPoint = rawState.droppingPoint || null,
  } = rawState;

  // Persist draft in session storage
  if (location.state && location.state.bus) {
    try {
      sessionStorage.setItem("abhibus_booking_draft", JSON.stringify(location.state));
    } catch {}
  }

  const getCityDefaultStop = (city, type = "boarding") => {
    const c = (city || "").toLowerCase();
    if (c.includes("chennai")) return type === "boarding" ? "Koyambedu" : "CMBT";
    if (c.includes("bangalore") || c.includes("bengaluru")) return type === "boarding" ? "Majestic" : "Electronic City";
    if (c.includes("hyderabad")) return type === "boarding" ? "Miyapur" : "LB Nagar";
    if (c.includes("vijayawada")) return type === "boarding" ? "Benz Circle" : "RTC Bus Stand (PNBS)";
    if (c.includes("coimbatore")) return type === "boarding" ? "Gandhipuram" : "Omni Bus Stand";
    return `${city || "City"} Main Bus Stand`;
  };

  const getValidStop = (point, city, type = "boarding") => {
    if (!point) return getCityDefaultStop(city, type);
    const c = (city || "").toLowerCase();
    const p = (point || "").toLowerCase();
    if ((c.includes("chennai") || c.includes("bangalore") || c.includes("bengaluru")) &&
        (p.includes("hyderabad") || p.includes("vijayawada") || p.includes("benz") || p.includes("gachibowli") || p.includes("miyapur") || p.includes("wipro"))) {
      return getCityDefaultStop(city, type);
    }
    return point;
  };

  const [currentBoardingPoint, setCurrentBoardingPoint] = useState(() => 
    getValidStop(boardingPoint, bus?.source, "boarding")
  );
  const [currentDroppingPoint, setCurrentDroppingPoint] = useState(() => 
    getValidStop(droppingPoint, bus?.destination, "dropping")
  );
  const [isBoardingModalOpen, setIsBoardingModalOpen] = useState(false);

  // Contact details
  const [phone, setPhone] = useState(user?.phone || "8858405555");
  const [email, setEmail] = useState(user?.email || "pavansaimajeti@gmail.com");

  // Primary Passenger
  const [fullName, setFullName] = useState(user?.name || "Pavan Sai");
  const [age, setAge] = useState("26");
  const [gender, setGender] = useState("male"); // 'male' | 'female'
  const [addInsurance, setAddInsurance] = useState(true);

  // Modal and submission state
  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const savedPassengers = [
    { name: "Pavan Sai", age: "26", gender: "male" },
    { name: "M Suryanarayana", age: "56", gender: "male" },
    { name: "M Sarada", age: "48", gender: "female" },
    { name: "Rahul Sharma", age: "24", gender: "male" },
  ];

  const handleSelectQuickPassenger = (p) => {
    setFullName(p.name);
    setAge(p.age);
    setGender(p.gender);
  };

  const offer = bus?.appliedOffer;
  const rawAmount = totalAmount + (addInsurance ? 39 : 0);
  let discountAmount = 0;
  if (offer) {
    if (offer.discountType === "percent") {
      discountAmount = Math.min(
        offer.maxDiscount || 150,
        Math.round(totalAmount * (offer.discountValue / 100))
      );
    } else {
      discountAmount = offer.discountValue;
    }
  }
  const finalAmount = Math.max(50, rawAmount - discountAmount);

  const handleProceedToPayment = () => {
    setError("");

    if (!fullName.trim() || !age) {
      setError("Please enter the passenger's full name and age.");
      return;
    }

    if (!email.trim() || !phone.trim()) {
      setError("Please provide a valid contact email and 10-digit mobile number.");
      return;
    }

    if (phone.trim().replace(/[^0-9]/g, "").length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    // If user is not authenticated, prompt them to login
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: location,
          message: "Please login to your ABHI BUS account to finalize this booking.",
        },
      });
      return;
    }

    // Open UPI Payment Gateway
    setIsUpiModalOpen(true);
  };

  const handlePaymentSuccess = async (paymentDetails) => {
    setIsUpiModalOpen(false);
    setSubmitting(true);
    setError("");

    try {
      // Connect to existing PostgreSQL backend if not already verified in modal
      let confirmedBooking = paymentDetails.booking;
      let finalSeats = paymentDetails.selectedSeats || selectedSeats;

      if (!confirmedBooking) {
        const response = await bookingApi.create(bus.route_id, selectedSeats, travelDate);
        confirmedBooking = response.booking;
        finalSeats = response.selected_seats || selectedSeats;
      }

      navigate("/booking-confirmation", {
        state: {
          booking: {
            ...confirmedBooking,
            journey_date: travelDate,
          },
          travelDate,
          selectedSeats: finalSeats,
          bus: { ...bus, travelDate },
          user: {
            name: fullName,
            email: email,
            phone: phone,
          },
          payment: paymentDetails,
          boardingPoint: currentBoardingPoint,
          droppingPoint: currentDroppingPoint,
        },
        replace: true,
      });
    } catch (err) {
      console.error("Booking error:", err);
      // If error occurs, inform user clearly
      setError(
        err.message ||
          "Unable to confirm booking in database. Another passenger may have reserved this seat."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="passenger-details-page-layout">
      {/* Top Breadcrumb */}
      <div className="passenger-page-nav-bar">
        <Link to={`/select-seats/${bus.route_id}`} className="btn-back-link">
          ← Back to Seat Selection
        </Link>
        <h2>Passenger & Contact Details</h2>
      </div>

      <div className="passenger-workspace-grid">
        {/* Left Side: Form Information */}
        <div className="passenger-form-column">
          {error && <div className="alert-box alert-error">{error}</div>}

          {/* Journey Summary Banner */}
          <div className="trip-reliability-summary-card">
            <div className="card-top-shield-row">
              <span className="shield-icon">🛡️</span>
              <strong>ABHI BUS Assured • Reliable & Safe Transit</strong>
            </div>

            <div className="traveller-sub-row">
              <div className="route-route-info">
                <strong>{bus.source} → {bus.destination}</strong>
                <span className="bus-op-tag">{bus.bus_name}</span>
                <span style={{ fontSize: "0.85rem", color: "#b45309", background: "#fef3c7", padding: "2px 8px", borderRadius: "4px", fontWeight: "600", marginLeft: "8px" }}>
                  📅 {formatDisplayDate(travelDate)}
                </span>
              </div>
              <div className="seat-summary-tag">
                {selectedSeats.length} Seat{selectedSeats.length > 1 ? "s" : ""}:{" "}
                <strong>{selectedSeats.join(", ")}</strong>
              </div>
            </div>

            <div className="boarding-drop-bar" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
              <div className="bd-item">
                <span className="bd-lbl">Boarding Point ({bus.source}):</span>
                <span className="bd-val" style={{ color: "#d84e55", fontWeight: "700" }}>{currentBoardingPoint}</span>
              </div>
              <div className="bd-arrow">→</div>
              <div className="bd-item">
                <span className="bd-lbl">Dropping Point ({bus.destination}):</span>
                <span className="bd-val" style={{ color: "#16a34a", fontWeight: "700" }}>{currentDroppingPoint}</span>
              </div>
              <button
                type="button"
                className="btn-change-points"
                onClick={() => setIsBoardingModalOpen(true)}
                style={{
                  background: "#fff1f2",
                  color: "#d84e55",
                  border: "1px solid #fecdd3",
                  borderRadius: "6px",
                  padding: "5px 12px",
                  fontSize: "0.82rem",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                ✏️ Change Stops
              </button>
            </div>
          </div>

          {/* Contact Details Card */}
          <div className="passenger-section-card">
            <div className="section-title-row">
              <h3>📱 Contact Details</h3>
              <span className="sub-hint">Your E-Ticket and Bus Tracking link will be sent here</span>
            </div>

            <div className="contact-inputs-grid">
              <div className="form-group">
                <label>Mobile Number *</label>
                <div className="input-field-wrapper">
                  <span className="input-leading-icon">+91</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Gmail / Email Address *</label>
                <div className="input-field-wrapper">
                  <span className="input-leading-icon">✉️</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. pavansaimajeti@gmail.com"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Passenger Information Card */}
          <div className="passenger-section-card">
            <div className="section-title-row">
              <h3>👤 Passenger Details</h3>
              <span className="sub-hint">Seat(s): {selectedSeats.join(", ")}</span>
            </div>

            {/* Quick Fill Pills */}
            <div className="saved-passengers-strip">
              <span className="saved-lbl">Quick Fill:</span>
              {savedPassengers.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="quick-passenger-btn"
                  onClick={() => handleSelectQuickPassenger(p)}
                >
                  {p.name} ({p.age}y • {p.gender === "male" ? "M" : "F"})
                </button>
              ))}
            </div>

            <div className="passenger-inputs-grid">
              <div className="form-group span-2">
                <label>Full Passenger Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter passenger's full name as per Govt ID"
                  required
                />
              </div>

              <div className="form-group">
                <label>Age *</label>
                <input
                  type="number"
                  min="5"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Age"
                  required
                />
              </div>

              <div className="form-group">
                <label>Gender *</label>
                <div className="gender-toggle-group">
                  <button
                    type="button"
                    className={`btn-gender ${gender === "male" ? "active" : ""}`}
                    onClick={() => setGender("male")}
                  >
                    👨 Male
                  </button>
                  <button
                    type="button"
                    className={`btn-gender ${gender === "female" ? "active" : ""}`}
                    onClick={() => setGender("female")}
                  >
                    👩 Female
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Trip Insurance / Zero Cancellation Card */}
          <div className="passenger-section-card insurance-card">
            <div className="insurance-content-row">
              <div className="insurance-checkbox-col">
                <input
                  type="checkbox"
                  id="insurance-check"
                  checked={addInsurance}
                  onChange={(e) => setAddInsurance(e.target.checked)}
                />
              </div>
              <div className="insurance-text-col">
                <label htmlFor="insurance-check" className="insurance-headline">
                  🛡️ Secure your trip with Zero Cancellation Refund (₹39 per seat)
                </label>
                <p className="insurance-desc">
                  Get 100% instant refund if you cancel your trip up to 2 hours before departure.
                </p>
              </div>
              <div className="insurance-fee-col">
                <strong>+₹39</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Fare Summary & Pay Button */}
        <div className="passenger-summary-column">
          <div className="fare-summary-card-pro">
            <h3>Payment Summary</h3>

            <div className="fare-item-row">
              <span>Base Ticket Fare ({selectedSeats.length} seats)</span>
              <strong>₹{totalAmount}</strong>
            </div>

            {addInsurance && (
              <div className="fare-item-row">
                <span>Trip Security & Insurance</span>
                <strong>₹39</strong>
              </div>
            )}

            {discountAmount > 0 ? (
              <div className="fare-item-row discount">
                <span>Promo Code ({offer?.code}) Discount</span>
                <span className="green-text">-₹{discountAmount}</span>
              </div>
            ) : (
              <div className="fare-item-row discount">
                <span>Special Online Booking Discount</span>
                <span className="green-text">-₹0</span>
              </div>
            )}

            <div className="fare-summary-divider"></div>

            <div className="fare-item-row grand-total">
              <span>Total Payable Amount</span>
              <strong className="grand-price">₹{finalAmount}</strong>
            </div>

            <div className="payment-security-note">
              🔒 100% Safe & Secure Payments powered by UPI Gateway
            </div>

            {!isAuthenticated && (
              <div className="alert-box alert-warning">
                ℹ️ You will be directed to login before payment is processed.
              </div>
            )}

            <button
              type="button"
              className="btn-pay-now-large"
              onClick={handleProceedToPayment}
              disabled={submitting}
            >
              {submitting ? (
                <span className="btn-loading">
                  <span className="spinner"></span> Processing Booking...
                </span>
              ) : (
                `Proceed to Pay ₹${finalAmount} via UPI ➔`
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Change Boarding & Dropping Points Modal */}
      <BoardingPointsModal
        isOpen={isBoardingModalOpen}
        onClose={() => setIsBoardingModalOpen(false)}
        bus={bus}
        initialBoarding={currentBoardingPoint}
        initialDropping={currentDroppingPoint}
        onSelectBoardingPoint={(b, d) => {
          setCurrentBoardingPoint(b);
          setCurrentDroppingPoint(d);
          setIsBoardingModalOpen(false);
        }}
      />

      {/* UPI Payment Modal */}
      <UpiPaymentModal
        isOpen={isUpiModalOpen}
        onClose={() => setIsUpiModalOpen(false)}
        amount={finalAmount}
        bus={bus}
        travelDate={travelDate}
        selectedSeats={selectedSeats}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}

export default PassengerDetails;
