import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { bookingApi } from "../services/api";
import { formatDisplayDate } from "../utils/dateUtils";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmCancelBooking, setConfirmCancelBooking] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await bookingApi.getMyBookings();
      const list = Array.isArray(data) ? data : data.bookings || [];
      setBookings(list);
    } catch (err) {
      console.error("Fetch bookings error:", err);
      setError(err.message || "Failed to load bookings. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleOpenCancelDialog = (booking) => {
    setConfirmCancelBooking(booking);
  };

  const handleConfirmCancel = async () => {
    if (!confirmCancelBooking) return;

    const bookingId = confirmCancelBooking.booking_id;
    setCancellingId(bookingId);
    setError("");
    setSuccessMessage("");

    try {
      const res = await bookingApi.cancel(bookingId);
      setSuccessMessage(
        res.message || `Booking #${bookingId} was successfully cancelled. Refund initiated to original UPI source.`
      );

      // Update the booking status in the local state
      setBookings((prev) =>
        prev.map((b) =>
          b.booking_id === bookingId ? { ...b, status: "Cancelled" } : b
        )
      );
      setConfirmCancelBooking(null);
    } catch (err) {
      console.error("Cancel error:", err);
      setError(err.message || "Failed to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "--";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="my-bookings-page">
      <div className="bookings-container">
        <div className="bookings-header">
          <div>
            <h2>📑 My Bookings</h2>
            <p>Manage your upcoming trips and review your past journeys</p>
          </div>
          <Link to="/" className="btn-search-new">
            + Book Another Bus
          </Link>
        </div>

        {successMessage && (
          <div className="alert-box alert-success">{successMessage}</div>
        )}
        {error && <div className="alert-box alert-error">{error}</div>}

        {loading && (
          <div className="loading-state">
            <div className="spinner-large"></div>
            <p>Fetching your booking history...</p>
          </div>
        )}

        {!loading && bookings.length === 0 && !error && (
          <div className="no-bookings-card">
            <span className="no-bookings-icon">🎫</span>
            <h3>No bookings yet!</h3>
            <p>You haven't booked any bus tickets with ABHI BUS yet.</p>
            <Link to="/" className="btn-auth-submit btn-inline">
              Search Buses Now
            </Link>
          </div>
        )}

        {!loading && bookings.length > 0 && (
          <div className="bookings-list">
            {bookings.map((booking) => {
              const isConfirmed = booking.status === "Confirmed";

              return (
                <div
                  key={booking.booking_id}
                  className={`booking-card-item ${
                    isConfirmed ? "status-confirmed" : "status-cancelled"
                  }`}
                >
                  <div className="booking-item-header">
                    <div className="header-left">
                      <span className="booking-badge-id">
                        Ticket #{booking.booking_id}
                      </span>
                      {booking.journey_date && (
                        <span className="booking-date" style={{ color: "#d84e55", fontWeight: "700", marginRight: "10px" }}>
                          📅 Journey: {formatDisplayDate(booking.journey_date)}
                        </span>
                      )}
                      <span className="booking-date">
                        Booked on: {formatDateTime(booking.booking_date)}
                      </span>
                    </div>

                    <div className="header-right">
                      <span
                        className={`status-pill ${
                          isConfirmed ? "pill-confirmed" : "pill-cancelled"
                        }`}
                      >
                        ● {booking.status}
                      </span>
                    </div>
                  </div>

                  <div className="booking-item-body">
                    <div className="bus-operator-name">
                      <h3>{booking.bus_name || "ABHI BUS"}</h3>
                    </div>

                    <div className="trip-route-info">
                      <div className="route-point">
                        <span className="point-time">
                          {booking.departure_time || "06:00 AM"}
                        </span>
                        <span className="point-city">{booking.source}</span>
                      </div>

                      <div className="route-arrow">
                        <span className="arrow-line">───────►</span>
                      </div>

                      <div className="route-point">
                        <span className="point-time">
                          {booking.arrival_time || "12:00 PM"}
                        </span>
                        <span className="point-city">{booking.destination}</span>
                      </div>
                    </div>

                    <div className="booking-item-meta">
                      <div className="meta-item">
                        <span className="meta-label">Seats Booked:</span>
                        <span className="meta-val">
                          {booking.seats_booked} seat
                          {booking.seats_booked > 1 ? "s" : ""}
                        </span>
                      </div>

                      <div className="meta-item">
                        <span className="meta-label">Total Amount:</span>
                        <span className="meta-val fare-highlight">
                          ₹{booking.total_amount}
                        </span>
                      </div>

                      <div className="meta-item">
                        <span className="meta-label">Payment:</span>
                        <span className="meta-val upi-paid-badge">
                          ⚡ UPI (Paid)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="booking-item-footer">
                    {isConfirmed ? (
                      <button
                        type="button"
                        onClick={() => handleOpenCancelDialog(booking)}
                        disabled={cancellingId === booking.booking_id}
                        className="btn-cancel-ticket"
                      >
                        {cancellingId === booking.booking_id
                          ? "Cancelling..."
                          : "Cancel Ticket"}
                      </button>
                    ) : (
                      <span className="cancelled-note">
                        This booking has been cancelled and seats were released.
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Confirmation Modal for Ticket Cancellation */}
        {confirmCancelBooking && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Confirm Cancellation</h3>
              <p>
                Are you sure you want to cancel booking{" "}
                <strong>#{confirmCancelBooking.booking_id}</strong> (
                {confirmCancelBooking.source} →{" "}
                {confirmCancelBooking.destination})?
              </p>
              <p className="modal-warning">
                ⚠️ This action cannot be undone. All reserved seats will be immediately released back into available inventory.
              </p>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setConfirmCancelBooking(null)}
                  disabled={cancellingId !== null}
                >
                  Keep Ticket
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleConfirmCancel}
                  disabled={cancellingId !== null}
                >
                  {cancellingId !== null ? "Cancelling..." : "Yes, Cancel Ticket"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
