import { useNavigate } from "react-router-dom";

function BusCard({ bus }) {
  const navigate = useNavigate();

  const handleSelectSeats = () => {
    navigate(`/select-seats/${bus.route_id}`, {
      state: { bus },
    });
  };

  // Format time (e.g., "06:00:00" -> "06:00 AM")
  const formatTime = (timeStr) => {
    if (!timeStr) return "--:--";
    try {
      const [hours, minutes] = timeStr.split(":");
      const h = parseInt(hours, 10);
      const ampm = h >= 12 ? "PM" : "AM";
      const formattedH = h % 12 || 12;
      return `${formattedH.toString().padStart(2, "0")}:${minutes} ${ampm}`;
    } catch {
      return timeStr;
    }
  };

  return (
    <div className="bus-card-pro">
      <div className="bus-card-header">
        <div className="bus-title-group">
          <div className="bus-name-row">
            <h3 className="bus-name">{bus.bus_name || bus.name}</h3>
            <span className="rating-badge">⭐ 4.6 (1.2k)</span>
          </div>
          <div className="bus-subtypes">
            <span className="bus-type-badge">{bus.bus_type || "AC Sleeper (2+1)"}</span>
            {bus.bus_number && (
              <span className="bus-number-badge">#{bus.bus_number}</span>
            )}
            <span className="safety-badge">🛡️ Bus Safety Check</span>
          </div>
        </div>

        <div className="bus-fare-container">
          <span className="fare-label">Starting from</span>
          {bus.appliedOffer ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <div>
                <span style={{ textDecoration: "line-through", color: "#94a3b8", fontSize: "0.9rem", marginRight: "6px" }}>
                  ₹{Math.round(bus.fare)}
                </span>
                <span className="fare-amount" style={{ color: "#16a34a" }}>
                  ₹{Math.max(50, Math.round(bus.fare) - (bus.appliedOffer.discountType === "percent" ? Math.min(bus.appliedOffer.maxDiscount, Math.round(bus.fare * (bus.appliedOffer.discountValue / 100))) : bus.appliedOffer.discountValue))}
                </span>
              </div>
              <span style={{ fontSize: "0.72rem", background: "#f0fdf4", color: "#16a34a", padding: "1px 6px", borderRadius: "4px", fontWeight: "700" }}>
                🎁 {bus.appliedOffer.code} Applied
              </span>
            </div>
          ) : (
            <span className="fare-amount">₹{Math.round(bus.fare)}</span>
          )}
        </div>
      </div>

      <div className="bus-journey-info">
        <div className="journey-stop departure">
          <div className="time">{formatTime(bus.departure_time)}</div>
          <div className="city">{bus.source}</div>
          <div className="stop-label">Departure</div>
        </div>

        <div className="journey-duration">
          <div className="duration-line">
            <span className="dot start"></span>
            <span className="line"></span>
            <span className="bus-icon">🚌</span>
            <span className="line"></span>
            <span className="dot end"></span>
          </div>
          <div className="route-tag">Fastest Route • On Time</div>
        </div>

        <div className="journey-stop arrival">
          <div className="time">{formatTime(bus.arrival_time)}</div>
          <div className="city">{bus.destination}</div>
          <div className="stop-label">Arrival</div>
        </div>
      </div>

      <div className="bus-card-footer">
        <div className="bus-amenities">
          <span className="amenity-tag">✓ AC</span>
          <span className="amenity-tag">✓ Charging Point</span>
          <span className="amenity-tag">✓ Live Tracking</span>
          <span className="amenity-tag">✓ Emergency Exit</span>
          {bus.total_seats && (
            <span className="amenity-tag capacity">
              💺 {bus.total_seats} Seats
            </span>
          )}
        </div>

        <button onClick={handleSelectSeats} className="btn-select-seats">
          Select Seats ➔
        </button>
      </div>
    </div>
  );
}

export default BusCard;
