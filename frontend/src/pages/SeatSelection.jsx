import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { busApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import BoardingPointsModal from "../components/BoardingPointsModal";
import { formatDisplayDate, getLocalTodayDateString } from "../utils/dateUtils";

function SeatSelection() {
  const { routeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [bus, setBus] = useState(location.state?.bus || null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [activeDeck, setActiveDeck] = useState("all"); // 'all' | 'lower' | 'upper'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [isBoardingModalOpen, setIsBoardingModalOpen] = useState(false);
  const travelDate = bus?.travelDate || location.state?.travelDate || localStorage.getItem("abhi_bus_travel_date") || getLocalTodayDateString();

  // Fetch route info and booked seats for this specific journey date
  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      setLoading(true);
      setError("");

      try {
        // 1. Fetch booked seats from backend for this route and date
        const seatData = await busApi.getBookedSeats(routeId, travelDate);
        if (isMounted) {
          setBookedSeats(seatData.booked_seats || []);
        }

        // 2. If bus details were not passed via router state, fetch route info
        if (!bus) {
          const allRoutes = await busApi.getAllRoutes();
          const currentRoute = allRoutes.find(
            (r) => String(r.route_id) === String(routeId)
          );
          if (isMounted && currentRoute) {
            setBus({ ...currentRoute, travelDate });
          }
        }
      } catch (err) {
        if (isMounted) {
          setError("Failed to load seat layout. Please ensure backend is running.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [routeId, travelDate]);

  const totalSeats = Number(bus?.total_seats) || 40;
  const farePerSeat = Number(bus?.fare) || 349;
  const totalFare = selectedSeats.length * farePerSeat;

  // Toggle seat selection
  const handleSeatClick = (seatNumber) => {
    setActionMessage("");

    // Prevent selecting already booked seats
    if (bookedSeats.includes(seatNumber)) {
      setActionMessage(`Seat ${seatNumber} is already booked and unavailable.`);
      return;
    }

    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNumber));
    } else {
      if (selectedSeats.length >= 6) {
        setActionMessage("You can select a maximum of 6 seats per booking.");
        return;
      }
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  // Generate 2x2 seat grid (Lower and Upper deck representation)
  const rowsCount = Math.ceil(totalSeats / 4);
  const seatRows = [];
  for (let r = 1; r <= rowsCount; r++) {
    seatRows.push({
      rowNum: r,
      left: [`${r}A`, `${r}B`],
      right: [`${r}C`, `${r}D`],
    });
  }

  // Trigger Boarding Points Modal when seats are chosen
  const handleOpenBoardingModal = () => {
    if (selectedSeats.length === 0) {
      setActionMessage("Please select at least one seat to proceed.");
      return;
    }

    // Open Boarding & Dropping Points Modal
    setIsBoardingModalOpen(true);
  };

  // When Boarding & Dropping Points are chosen, navigate to Passenger Details
  const handleBoardingPointConfirmed = (boardingPt, droppingPt) => {
    setIsBoardingModalOpen(false);

    navigate("/passenger-details", {
      state: {
        bus: { ...bus, travelDate },
        travelDate,
        selectedSeats,
        totalAmount: totalFare,
        boardingPoint: boardingPt,
        droppingPoint: droppingPt,
      },
    });
  };

  if (loading) {
    return (
      <div className="seat-page-loading">
        <div className="spinner-large"></div>
        <p>Loading bus seat layout...</p>
      </div>
    );
  }

  if (error && !bus) {
    return (
      <div className="seat-page-container">
        <div className="alert-box alert-error">{error}</div>
        <Link to="/" className="btn-secondary">
          ← Back to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="seat-selection-page">
      {/* Route & Bus Header Bar */}
      <div className="seat-header-strip">
        <div className="seat-header-info">
          <Link to="/" className="back-breadcrumb">
            ← Back to Buses
          </Link>
          <h2>{bus?.bus_name || "ABHI BUS Express"}</h2>
          <div className="route-meta">
            <span className="route-badge">
              📍 {bus?.source} → {bus?.destination}
            </span>
            <span className="route-badge" style={{ background: "#fef3c7", color: "#92400e" }}>
              📅 {formatDisplayDate(travelDate)}
            </span>
            <span className="type-badge">🚌 {bus?.bus_type || "AC Seater / Sleeper (2+1)"}</span>
            {bus?.bus_number && (
              <span className="bus-no-badge">#{bus.bus_number}</span>
            )}
            <span className="women-zone-badge">👩 Women Safe Verified</span>
          </div>
        </div>
        <div className="seat-header-fare">
          <span className="rate-text">Starting Fare</span>
          <span className="rate-price">₹{farePerSeat}</span>
        </div>
      </div>

      {actionMessage && (
        <div className="alert-box alert-warning">{actionMessage}</div>
      )}
      {error && <div className="alert-box alert-error">{error}</div>}

      <div className="seat-layout-workspace">
        {/* Left Side: Bus Chassis Layout */}
        <div className="bus-chassis-card">
          {/* Deck Filters */}
          <div className="deck-filter-bar">
            <span className="deck-label">Filter Seats:</span>
            <button
              type="button"
              className={`deck-pill ${activeDeck === "all" ? "active" : ""}`}
              onClick={() => setActiveDeck("all")}
            >
              All Decks
            </button>
            <button
              type="button"
              className={`deck-pill ${activeDeck === "lower" ? "active" : ""}`}
              onClick={() => setActiveDeck("lower")}
            >
              Lower Deck ({totalSeats - bookedSeats.length} avail)
            </button>
            <button
              type="button"
              className={`deck-pill ${activeDeck === "upper" ? "active" : ""}`}
              onClick={() => setActiveDeck("upper")}
            >
              Upper Sleeper Deck
            </button>
          </div>

          <div className="bus-cabin-header">
            <div className="cabin-front-tag">Front of Bus</div>
            <div className="steering-group">
              <span className="steering-icon">🛞</span>
              <span className="driver-caption">Driver</span>
            </div>
          </div>

          {/* Seat Status Legend */}
          <div className="seat-legend">
            <div className="legend-item">
              <span className="legend-box available"></span>
              <span>Available ({totalSeats - bookedSeats.length})</span>
            </div>
            <div className="legend-item">
              <span className="legend-box selected"></span>
              <span>Selected ({selectedSeats.length})</span>
            </div>
            <div className="legend-item">
              <span className="legend-box booked"></span>
              <span>Booked ({bookedSeats.length})</span>
            </div>
            <div className="legend-item">
              <span className="legend-box women-reserved"></span>
              <span>Women Zone</span>
            </div>
          </div>

          {/* The Bus Seating Rows */}
          <div className="bus-seating-grid">
            {seatRows.map((row) => (
              <div key={row.rowNum} className="seat-row">
                {/* Left 2 seats */}
                <div className="seat-pair left-pair">
                  {row.left.map((seatNum) => {
                    const isBooked = bookedSeats.includes(seatNum);
                    const isSelected = selectedSeats.includes(seatNum);
                    return (
                      <button
                        key={seatNum}
                        type="button"
                        className={`seat-btn ${
                          isBooked ? "booked" : isSelected ? "selected" : "available"
                        }`}
                        onClick={() => handleSeatClick(seatNum)}
                        disabled={isBooked}
                        title={
                          isBooked
                            ? `Seat ${seatNum} is booked / sold out`
                            : isSelected
                            ? `Deselect seat ${seatNum}`
                            : `Select seat ${seatNum} - ₹${farePerSeat}`
                        }
                      >
                        <span className="seat-num">{seatNum}</span>
                        <span className="seat-price-tag">₹{farePerSeat}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Central Aisle */}
                <div className="aisle">
                  <span className="aisle-num">{row.rowNum}</span>
                  <span className="walkway-line"></span>
                </div>

                {/* Right 2 seats */}
                <div className="seat-pair right-pair">
                  {row.right.map((seatNum) => {
                    const isBooked = bookedSeats.includes(seatNum);
                    const isSelected = selectedSeats.includes(seatNum);
                    return (
                      <button
                        key={seatNum}
                        type="button"
                        className={`seat-btn ${
                          isBooked ? "booked" : isSelected ? "selected" : "available"
                        }`}
                        onClick={() => handleSeatClick(seatNum)}
                        disabled={isBooked}
                        title={
                          isBooked
                            ? `Seat ${seatNum} is booked / sold out`
                            : isSelected
                            ? `Deselect seat ${seatNum}`
                            : `Select seat ${seatNum} - ₹${farePerSeat}`
                        }
                      >
                        <span className="seat-num">{seatNum}</span>
                        <span className="seat-price-tag">₹{farePerSeat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="bus-rear">
            <span>ℹ️ Last row seats may not recline fully • Rear of Bus</span>
          </div>
        </div>

        {/* Right Side: Booking Summary & Checkout Card */}
        <div className="booking-summary-card">
          <div className="summary-header">
            <h3>Trip & Fare Summary</h3>
          </div>

          <div className="summary-body">
            <div className="summary-row">
              <span className="label">Bus Operator</span>
              <span className="value bold-val">{bus?.bus_name || "ABHI BUS"}</span>
            </div>

            <div className="summary-row">
              <span className="label">Journey Route</span>
              <span className="value">
                {bus?.source} → {bus?.destination}
              </span>
            </div>

            <div className="summary-row">
              <span className="label">Departure Time</span>
              <span className="value">{bus?.departure_time || "06:00 AM"}</span>
            </div>

            <div className="summary-divider"></div>

            <div className="selected-seats-section">
              <span className="label">Selected Seats ({selectedSeats.length})</span>
              {selectedSeats.length > 0 ? (
                <div className="seat-chips-list">
                  {selectedSeats.map((s) => (
                    <span key={s} className="seat-chip">
                      Seat {s}
                      <button
                        type="button"
                        onClick={() => handleSeatClick(s)}
                        className="chip-remove"
                        title="Remove seat"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="no-seats-hint">Click on available seats on the bus layout to select.</p>
              )}
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row">
              <span className="label">Ticket Fare</span>
              <span className="value">
                ₹{farePerSeat} × {selectedSeats.length}
              </span>
            </div>

            <div className="summary-row total-row">
              <span className="label">Total Amount</span>
              <span className="total-price">₹{totalFare}</span>
            </div>

            <div className="flow-step-hint">
              Next Step: Select your Boarding & Dropping Points
            </div>

            <button
              type="button"
              onClick={handleOpenBoardingModal}
              disabled={selectedSeats.length === 0}
              className="btn-confirm-booking"
            >
              {selectedSeats.length === 0
                ? "Select Seats to Continue"
                : `Select Boarding Point (${selectedSeats.length} seat${selectedSeats.length > 1 ? "s" : ""}) ➔`}
            </button>
          </div>
        </div>
      </div>

      {/* Boarding Points Modal (Opens when Select Boarding Point is clicked) */}
      <BoardingPointsModal
        isOpen={isBoardingModalOpen}
        onClose={() => setIsBoardingModalOpen(false)}
        bus={bus}
        initialBoarding={bus?.selectedBoardingPoint || ""}
        initialDropping={bus?.selectedDroppingPoint || ""}
        onSelectBoardingPoint={handleBoardingPointConfirmed}
      />
    </div>
  );
}

export default SeatSelection;
