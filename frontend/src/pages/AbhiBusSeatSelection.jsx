import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { busApi } from "../services/api";
import BoardingPointsModal from "../components/BoardingPointsModal";

function AbhiBusSeatSelection() {
  const { routeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const bus = location.state?.bus || {
    route_id: routeId,
    bus_name: "ABHI BUS Express",
    source: "Chennai",
    destination: "Bangalore",
    departure_time: "06:00 AM",
    fare: 500,
    bus_type: "AC Seater/Sleeper (2 + 1)",
    total_seats: 40,
  };

  const defaultBp = (bus?.source || "").toLowerCase().includes("chennai")
    ? "Koyambedu"
    : (bus?.source || "").toLowerCase().includes("bangalore")
    ? "Majestic"
    : (bus?.source || "").toLowerCase().includes("hyderabad")
    ? "Miyapur"
    : `${bus?.source || "Source"} Main Bus Stand`;

  const defaultDp = (bus?.destination || "").toLowerCase().includes("bangalore")
    ? "Majestic"
    : (bus?.destination || "").toLowerCase().includes("chennai")
    ? "Koyambedu"
    : (bus?.destination || "").toLowerCase().includes("vijayawada")
    ? "Benz Circle"
    : `${bus?.destination || "Destination"} Main Bus Stand`;

  const [boardingPoint, setBoardingPoint] = useState(
    location.state?.boardingPoint || defaultBp
  );
  const [droppingPoint, setDroppingPoint] = useState(
    location.state?.droppingPoint || defaultDp
  );

  const [activePriceFilter, setActivePriceFilter] = useState("all");
  const [womenZoneActive, setWomenZoneActive] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [isChangeBoardingOpen, setIsChangeBoardingOpen] = useState(false);

  // Lower Deck Layout matching Screenshot 4:
  const lowerLeftBerths = [
    { id: "1L", name: "1L", type: "sleeper", price: 719, isSoldOut: false },
    { id: "2L", name: "2L", type: "sleeper", price: 719, isSoldOut: false },
    { id: "3L", name: "3L", type: "sleeper", price: 719, isSoldOut: true },
    { id: "4L", name: "4L", type: "sleeper", price: 719, isSoldOut: true },
    { id: "5L", name: "5L", type: "sleeper", price: 719, isSoldOut: true },
  ];

  const lowerRightSeats = [
    { id: "1", name: "1", price: 349, isSoldOut: true },
    { id: "2", name: "2", price: 349, isSoldOut: true },
    { id: "3", name: "3", price: 349, isSoldOut: true },
    { id: "4", name: "4", price: 349, isSoldOut: true },
    { id: "6", name: "6", price: 349, isSoldOut: false },
    { id: "7", name: "7", price: 349, isSoldOut: true },
    { id: "10", name: "10", price: 349, isSoldOut: true },
    { id: "11", name: "11", price: 349, isSoldOut: false },
    { id: "13", name: "13", price: 349, isSoldOut: false },
    { id: "14", name: "14", price: 349, isSoldOut: true },
    { id: "15", name: "15", price: 349, isSoldOut: false },
    { id: "16", name: "16", price: 349, isSoldOut: false },
    { id: "18", name: "18", price: 349, isSoldOut: false, isFemale: true },
    { id: "20", name: "20", price: 349, isSoldOut: true },
  ];

  // Upper Deck Layout matching Screenshot 4:
  const upperLeftBerths = [
    { id: "1U", name: "1U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "2U", name: "2U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "3U", name: "3U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "4U", name: "4U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "5U", name: "5U", type: "sleeper", price: 579, isSoldOut: true },
  ];

  const upperRightBerths = [
    { id: "6U", name: "6U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "7U", name: "7U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "8U", name: "8U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "9U", name: "9U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "10U", name: "10U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "11U", name: "11U", type: "sleeper", price: 579, isSoldOut: false },
    { id: "12U", name: "12U", type: "sleeper", price: 579, isSoldOut: false },
    { id: "13U", name: "13U", type: "sleeper", price: 579, isSoldOut: true },
    { id: "14U", name: "14U", type: "sleeper", price: 579, isSoldOut: true },
  ];

  useEffect(() => {
    async function fetchBooked() {
      try {
        const data = await busApi.getBookedSeats(routeId);
        setBookedSeats(data.booked_seats || []);
      } catch (e) {
        setBookedSeats(["1A", "1B", "2A", "2B"]);
      }
    }
    fetchBooked();
  }, [routeId]);

  const handleSeatClick = (seat) => {
    if (seat.isSoldOut || bookedSeats.includes(seat.id)) {
      return;
    }

    const alreadySelected = selectedSeats.find((s) => s.id === seat.id);
    if (alreadySelected) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= 6) {
        alert("You can select up to 6 seats per booking.");
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const totalAmount = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const handleProceedToPassengers = () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least 1 seat to proceed.");
      return;
    }

    navigate("/passenger-details", {
      state: {
        bus,
        selectedSeats: selectedSeats.map((s) => s.name),
        seatObjects: selectedSeats,
        totalAmount,
        boardingPoint,
        droppingPoint,
      },
    });
  };

  return (
    <div className="abhibus-seats-page-layout">
      {/* Top Bar with Route & Women Zone (Screenshot 4) */}
      <header className="seats-top-header">
        <div className="header-left-col">
          <button
            type="button"
            className="btn-back-icon"
            onClick={() => navigate(-1)}
          >
            ←
          </button>
          <div className="seats-trip-meta">
            <h2>
              {bus.source} → {bus.destination}
            </h2>
            <p>
              Sun 29 Nov 2026, {bus.departure_time} | {bus.bus_name}
            </p>
          </div>
        </div>

        {/* Women Zone Profile Badge */}
        <div className="women-zone-anchor">
          <div
            className={`women-avatar-badge ${womenZoneActive ? "active" : ""}`}
            onClick={() => setWomenZoneActive(!womenZoneActive)}
            title="Women Zone"
          >
            <span className="avatar-icon">👩</span>
            <span className="w-text">Women Zone</span>
          </div>

          {!womenZoneActive && (
            <div
              className="women-zone-tooltip"
              onClick={() => setWomenZoneActive(true)}
            >
              <span>Tap for Women Zone</span>
            </div>
          )}
        </div>
      </header>

      {/* Boarding Point Banner with Change Option */}
      <div className="chosen-boarding-strip">
        <div className="b-strip-left">
          <span className="b-pin-ico">📍</span>
          <div>
            <span className="b-label">Pickup: <strong>{boardingPoint}</strong></span>
            <span className="d-label">Drop: <strong>{droppingPoint}</strong></span>
          </div>
        </div>
        <button
          type="button"
          className="btn-change-boarding"
          onClick={() => setIsChangeBoardingOpen(true)}
        >
          Change
        </button>
      </div>

      {/* Price Filter Chips (Screenshot 4: All, ₹349, ₹579) */}
      <div className="seats-price-filters-strip">
        <button
          type="button"
          className={`price-filter-btn ${
            activePriceFilter === "all" ? "active" : ""
          }`}
          onClick={() => setActivePriceFilter("all")}
        >
          All
        </button>

        <button
          type="button"
          className={`price-filter-btn ${
            activePriceFilter === "349" ? "active" : ""
          }`}
          onClick={() => setActivePriceFilter("349")}
        >
          <span className="seats-count-green">9 seats</span>
          <strong>₹349</strong>
        </button>

        <button
          type="button"
          className={`price-filter-btn ${
            activePriceFilter === "579" ? "active" : ""
          }`}
          onClick={() => setActivePriceFilter("579")}
        >
          <span className="seats-count-green">2 seats</span>
          <strong>₹579</strong>
        </button>
      </div>

      {/* Bus Deck Layout: Lower Deck & Upper Deck (Screenshot 4) */}
      <main className="decks-container-grid">
        {/* LOWER DECK */}
        <div className="deck-card lower-deck-card">
          <div className="deck-header-row">
            <h3 className="deck-title">Lower</h3>
            <span className="steering-wheel-icon">🚗 Steering</span>
          </div>

          <div className="extra-legroom-banner">
            <span>─── Extra Legroom ───</span>
          </div>

          <div className="deck-seating-columns">
            {/* Left Single Sleeper Berths */}
            <div className="column-sleepers-left">
              {lowerLeftBerths.map((seat) => {
                const isSelected = selectedSeats.some((s) => s.id === seat.id);
                const isSoldOut = seat.isSoldOut || bookedSeats.includes(seat.id);

                return (
                  <button
                    key={seat.id}
                    type="button"
                    className={`berth-card-sleeper ${
                      isSoldOut ? "sold-out" : isSelected ? "selected" : "available"
                    }`}
                    onClick={() => handleSeatClick(seat)}
                    disabled={isSoldOut}
                  >
                    {isSoldOut ? (
                      <span className="sold-out-cross">✕ Sold Out</span>
                    ) : (
                      <>
                        <span className="berth-price">₹{seat.price}</span>
                        <span className="berth-code">{seat.name}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Central Aisle / Walk Way */}
            <div className="walkway-column">
              <span className="walkway-text">WALK WAY</span>
            </div>

            {/* Right Seater Columns */}
            <div className="column-seaters-right">
              {lowerRightSeats.map((seat) => {
                const isSelected = selectedSeats.some((s) => s.id === seat.id);
                const isSoldOut = seat.isSoldOut || bookedSeats.includes(seat.id);

                return (
                  <button
                    key={seat.id}
                    type="button"
                    className={`seat-box-regular ${
                      isSoldOut ? "sold-out" : isSelected ? "selected" : "available"
                    } ${seat.isFemale ? "female-restricted" : ""}`}
                    onClick={() => handleSeatClick(seat)}
                    disabled={isSoldOut}
                  >
                    {isSoldOut ? (
                      <span className="seat-sold-out-label">Sold Out</span>
                    ) : (
                      <>
                        <span className="seat-fare-tag">₹{seat.price}</span>
                        <span className="seat-number-tag">{seat.name}</span>
                        {seat.isFemale && (
                          <span className="pink-female-strip"></span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* UPPER DECK */}
        <div className="deck-card upper-deck-card">
          <div className="deck-header-row">
            <h3 className="deck-title">Upper</h3>
          </div>

          <div className="deck-seating-columns">
            {/* Left Upper Berths */}
            <div className="column-sleepers-left">
              {upperLeftBerths.map((seat) => {
                const isSelected = selectedSeats.some((s) => s.id === seat.id);
                const isSoldOut = seat.isSoldOut || bookedSeats.includes(seat.id);

                return (
                  <button
                    key={seat.id}
                    type="button"
                    className={`berth-card-sleeper ${
                      isSoldOut ? "sold-out" : isSelected ? "selected" : "available"
                    }`}
                    onClick={() => handleSeatClick(seat)}
                    disabled={isSoldOut}
                  >
                    {isSoldOut ? (
                      <span className="sold-out-cross">✕ Sold Out</span>
                    ) : (
                      <>
                        <span className="berth-price">₹{seat.price}</span>
                        <span className="berth-code">{seat.name}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Central Walkway */}
            <div className="walkway-column">
              <span className="walkway-text">WALK WAY</span>
            </div>

            {/* Right Upper Berths */}
            <div className="column-sleepers-right">
              {upperRightBerths.map((seat) => {
                const isSelected = selectedSeats.some((s) => s.id === seat.id);
                const isSoldOut = seat.isSoldOut || bookedSeats.includes(seat.id);

                return (
                  <button
                    key={seat.id}
                    type="button"
                    className={`berth-card-sleeper right-berth ${
                      isSoldOut ? "sold-out" : isSelected ? "selected" : "available"
                    }`}
                    onClick={() => handleSeatClick(seat)}
                    disabled={isSoldOut}
                  >
                    {isSoldOut ? (
                      <span className="sold-out-cross">✕ Sold Out</span>
                    ) : (
                      <>
                        <span className="berth-price">₹{seat.price}</span>
                        <span className="berth-code">{seat.name}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Recline Toast Notification (Screenshot 4) */}
      <div className="recline-toast-notice">
        <span>Last row seats may not recline</span>
      </div>

      {/* Bottom Bus Drawer Details (Screenshot 4) */}
      <div className="seats-bottom-drawer">
        <div className="drawer-bus-info-row">
          <div>
            <h4 className="drawer-bus-name">{bus.bus_name}</h4>
            <span className="drawer-bus-type">{bus.bus_type}</span>
            <div className="drawer-badges-row">
              <span className="drawer-badge">🚌 Brand New Bus*</span>
              <span className="drawer-badge">✓ Bus Safety Check</span>
              <span className="drawer-badge gold">⭐ Top Rated</span>
            </div>
          </div>

          <div
            className="drawer-bus-view-btn"
            onClick={() => alert("360 panoramic view of Fresh Bus interior")}
          >
            <span className="bus-thumb-ico">🚍</span>
            <span className="view-text">Tap to View</span>
          </div>
        </div>

        {/* Selected Seats and Checkout Trigger */}
        <div className="drawer-checkout-action-row">
          <div className="checkout-fare-summary">
            <span className="total-digits">
              ₹{totalAmount > 0 ? totalAmount : bus.fare}
            </span>
            <span className="selected-seats-chips">
              {selectedSeats.length > 0
                ? `${selectedSeats.length} Seat(s): ${selectedSeats
                    .map((s) => s.name)
                    .join(", ")}`
                : "Select seats above"}
            </span>
          </div>

          <button
            type="button"
            className="btn-abhibus-proceed-red"
            disabled={selectedSeats.length === 0}
            onClick={handleProceedToPassengers}
          >
            {selectedSeats.length > 0
              ? `Proceed (₹${totalAmount})`
              : "Select Seats"}
          </button>
        </div>
      </div>

      {/* Boarding Points Popup Modal if user clicks 'Change' */}
      <BoardingPointsModal
        isOpen={isChangeBoardingOpen}
        onClose={() => setIsChangeBoardingOpen(false)}
        bus={bus}
        onSelectBoardingPoint={(bp, dp) => {
          setBoardingPoint(bp);
          setDroppingPoint(dp);
          setIsChangeBoardingOpen(false);
        }}
      />
    </div>
  );
}

export default AbhiBusSeatSelection;
