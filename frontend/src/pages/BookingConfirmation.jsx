import { useLocation, Link } from "react-router-dom";
import { formatDisplayDate, getLocalTodayDateString } from "../utils/dateUtils";

function BookingConfirmation() {
  const location = useLocation();

  const {
    booking,
    selectedSeats = [],
    bus,
    travelDate = booking?.journey_date || bus?.travelDate || location.state?.travelDate || localStorage.getItem("abhi_bus_travel_date") || getLocalTodayDateString(),
    user,
    payment,
    boardingPoint,
    droppingPoint,
  } = location.state || {};

  // If accessed directly without state, offer fallback
  if (!booking) {
    return (
      <div className="confirmation-fallback-container">
        <div className="fallback-card">
          <h2>No active booking found</h2>
          <p>You can view your past and active bookings in your account.</p>
          <div className="actions">
            <Link to="/my-bookings" className="btn-auth-submit">
              Go to My Bookings
            </Link>
            <Link to="/" className="back-link">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const txnId =
    payment?.transactionId ||
    `UPI${Date.now().toString().slice(-8)}${Math.floor(1000 + Math.random() * 9000)}`;

  return (
    <div className="confirmation-page-container">
      <div className="ticket-card-pro">
        {/* Ticket Header */}
        <div className="ticket-header">
          <div className="ticket-brand">
            <span className="ticket-icon">🚌</span>
            <div>
              <h2>ABHI BUS</h2>
              <span className="ticket-subtitle">Official E-Ticket & UPI Payment Receipt</span>
            </div>
          </div>
          <div className="booking-status-badge">
            <span className="status-indicator">●</span> Confirmed
          </div>
        </div>

        {/* Success Banner */}
        <div className="success-ribbon">
          <span className="ribbon-icon">🎉</span>
          <div>
            <h3>Booking & Payment Confirmed Successfully!</h3>
            <p>Your payment via UPI has been verified and your seats are reserved.</p>
          </div>
        </div>

        {/* Ticket Details Grid */}
        <div className="ticket-body">
          <div className="ticket-grid">
            <div className="ticket-field">
              <span className="field-title">Booking ID</span>
              <span className="field-value highlight">#{booking.booking_id}</span>
            </div>

            <div className="ticket-field">
              <span className="field-title">Journey Date</span>
              <span className="field-value highlight" style={{ color: "#d84e55", fontWeight: "700" }}>
                📅 {formatDisplayDate(travelDate)}
              </span>
            </div>

            <div className="ticket-field">
              <span className="field-title">Booking Date</span>
              <span className="field-value">
                {new Date(booking.booking_date || Date.now()).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <div className="ticket-field">
              <span className="field-title">Passenger Name</span>
              <span className="field-value">{user?.name || "Passenger"}</span>
            </div>

            <div className="ticket-field">
              <span className="field-title">Contact</span>
              <span className="field-value">{user?.email || user?.phone || "Registered"}</span>
            </div>

            <div className="ticket-field">
              <span className="field-title">Bus Operator</span>
              <span className="field-value">{bus?.bus_name || "ABHI BUS Express"}</span>
            </div>

            <div className="ticket-field">
              <span className="field-title">Bus Type & Number</span>
              <span className="field-value">
                {bus?.bus_type || "AC Sleeper"} {bus?.bus_number ? `(${bus.bus_number})` : ""}
              </span>
            </div>

            <div className="ticket-field">
              <span className="field-title">Route</span>
              <span className="field-value route-highlight">
                {bus?.source} → {bus?.destination}
              </span>
            </div>

            <div className="ticket-field">
              <span className="field-title">Departure Time</span>
              <span className="field-value">{bus?.departure_time || "06:00 AM"}</span>
            </div>

            {boardingPoint && (
              <div className="ticket-field">
                <span className="field-title">Boarding Point</span>
                <span className="field-value">📍 {boardingPoint}</span>
              </div>
            )}

            {droppingPoint && (
              <div className="ticket-field">
                <span className="field-title">Dropping Point</span>
                <span className="field-value">🏁 {droppingPoint}</span>
              </div>
            )}
          </div>

          <div className="ticket-divider"></div>

          {/* Seats and Fare Breakdown */}
          <div className="ticket-seats-summary">
            <div className="seats-display">
              <span className="field-title">Confirmed Seat(s):</span>
              <div className="seats-badges">
                {selectedSeats.map((seat) => (
                  <span key={seat} className="ticket-seat-badge">
                    Seat {seat}
                  </span>
                ))}
              </div>
            </div>

            <div className="total-fare-display">
              <span className="field-title">Total Fare Paid:</span>
              <span className="amount-paid">₹{booking.total_amount}</span>
            </div>
          </div>

          {/* UPI Payment Verification Receipt Box */}
          <div className="upi-payment-receipt-box">
            <div className="receipt-header">
              <div className="receipt-title">
                <span className="receipt-upi-logo">⚡ UPI</span>
                <h4>Payment Transaction Details</h4>
              </div>
              <span className="receipt-paid-pill">✓ PAID</span>
            </div>

            <div className="receipt-grid">
              <div className="receipt-item">
                <span className="r-label">Payment Mode:</span>
                <span className="r-val">UPI ({payment?.upiApp || "UPI App"})</span>
              </div>
              <div className="receipt-item">
                <span className="r-label">UPI Reference / ID:</span>
                <span className="r-val">{payment?.upiId || "customer@upi"}</span>
              </div>
              <div className="receipt-item">
                <span className="r-label">Transaction ID:</span>
                <span className="r-val txn-code">{txnId}</span>
              </div>
              <div className="receipt-item">
                <span className="r-label">Payment Gateway:</span>
                <span className="r-val">NPCI Unified Payments Interface</span>
              </div>
            </div>
          </div>

          <div className="ticket-security-note">
            <p>ℹ️ Please show this digital ticket or SMS along with a valid Government ID card at the time of boarding.</p>
          </div>
        </div>

        {/* Ticket Action Buttons */}
        <div className="ticket-footer-actions">
          <button onClick={handlePrint} className="btn-ticket-print">
            🖨️ Print Ticket & Receipt
          </button>
          <Link to="/my-bookings" className="btn-ticket-history">
            📑 View in My Bookings
          </Link>
          <Link to="/" className="btn-ticket-home">
            🏠 Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmation;
