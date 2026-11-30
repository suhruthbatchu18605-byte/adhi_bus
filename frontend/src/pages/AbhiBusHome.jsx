import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AbhiBusBottomNav from "../components/AbhiBusBottomNav";

function AbhiBusHome() {
  const navigate = useNavigate();

  const [activeService, setActiveService] = useState("buses");
  const [source, setSource] = useState("Hyderabad");
  const [destination, setDestination] = useState("Vijayawada");
  const [selectedDate, setSelectedDate] = useState("29");
  const [secureTrip, setSecureTrip] = useState(true);
  const [filterPreference, setFilterPreference] = useState("");

  const dates = [
    { dayNum: "29", dayName: "Sun", isToday: true, label: "Today" },
    { dayNum: "30", dayName: "Mon", isToday: false },
    { dayNum: "1", dayName: "Tue", isToday: false },
    { dayNum: "2", dayName: "Wed", isToday: false },
    { dayNum: "3", dayName: "Thu", isToday: false },
  ];

  const handleSwap = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
  };

  const handleSearchBuses = (e) => {
    e.preventDefault();
    if (!source.trim() || !destination.trim()) {
      alert("Please enter both source and destination cities.");
      return;
    }
    navigate(
      `/search-results?source=${encodeURIComponent(
        source.trim()
      )}&destination=${encodeURIComponent(destination.trim())}&date=29-Nov-2026`,
      {
        state: {
          source: source.trim(),
          destination: destination.trim(),
          secureTrip,
          filterPreference,
        },
      }
    );
  };

  return (
    <div className="abhibus-home-layout">
      {/* Top App Bar Header */}
      <header className="abhibus-top-bar">
        <div className="brand-header-row">
          <div className="brand-title">
            <span className="brand-bus-badge">🚌</span>
            <span className="brand-name-red">abhi</span>
            <span className="brand-name-dark">bus</span>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="btn-header-women"
              onClick={() => setFilterPreference("women")}
              title="Women Zone"
            >
              👩 <span className="women-text">Women Zone</span>
            </button>
          </div>
        </div>

        {/* 4 Service Tabs: Buses, Flights, Trains, Hotels (Screenshot 3) */}
        <div className="services-tab-bar">
          <button
            type="button"
            className={`service-tab ${activeService === "buses" ? "active" : ""}`}
            onClick={() => setActiveService("buses")}
          >
            <span className="service-tab-icon">🚌</span>
            <span className="service-tab-text">Buses</span>
            {activeService === "buses" && <span className="active-tab-bar"></span>}
          </button>

          <button
            type="button"
            className={`service-tab ${activeService === "flights" ? "active" : ""}`}
            onClick={() => {
              setActiveService("flights");
              alert("Flights booking module active!");
            }}
          >
            <span className="service-tab-icon">✈️</span>
            <span className="service-tab-text">Flights</span>
          </button>

          <button
            type="button"
            className={`service-tab ${activeService === "trains" ? "active" : ""}`}
            onClick={() => {
              setActiveService("trains");
              alert("Trains ticket booking module active!");
            }}
          >
            <span className="service-tab-icon">🚆</span>
            <span className="service-tab-text">Trains</span>
          </button>

          <button
            type="button"
            className={`service-tab ${activeService === "hotels" ? "active" : ""}`}
            onClick={() => {
              setActiveService("hotels");
              alert("Hotels module active - Upto 80% Off applied!");
            }}
          >
            <span className="service-tab-icon">🏨</span>
            <div className="tab-with-badge">
              <span className="service-tab-text">Hotels</span>
              <span className="tab-discount-pill">Upto 80% Off</span>
            </div>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="abhibus-main-scrollable">
        {/* Main Search Card (Screenshot 3) */}
        <div className="abhibus-search-card">
          <form onSubmit={handleSearchBuses} className="search-inputs-block">
            {/* Leaving From */}
            <div className="search-field-row">
              <span className="field-type-icon arrow-up">▲</span>
              <div className="field-input-box">
                <label>Leaving From</label>
                <input
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. Hyderabad, Chennai"
                  required
                />
              </div>
              <button
                type="button"
                className="btn-city-swap-round"
                onClick={handleSwap}
                title="Swap source & destination"
              >
                ⇅
              </button>
            </div>

            <div className="field-divider-line"></div>

            {/* Going To */}
            <div className="search-field-row">
              <span className="field-type-icon pin-icon">📍</span>
              <div className="field-input-box">
                <label>Going To</label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Vijayawada, Bangalore"
                  required
                />
              </div>
            </div>

            <div className="field-divider-line"></div>

            {/* Date Selection Row */}
            <div className="date-selection-row">
              <div className="month-tag">
                <span className="cal-icon">📅</span>
                <div>
                  <span className="month-name">NOV</span>
                  <span className="year-name">2026</span>
                </div>
              </div>

              <div className="date-chips-scroll">
                {dates.map((d) => {
                  const isSelected = selectedDate === d.dayNum;
                  return (
                    <button
                      key={d.dayNum}
                      type="button"
                      className={`date-chip ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedDate(d.dayNum)}
                    >
                      {d.label && <span className="today-badge">{d.label}</span>}
                      <span className="chip-day-num">{d.dayNum}</span>
                      <span className="chip-day-name">{d.dayName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personalized Experiences Pills */}
            <div className="personalized-section">
              <span className="personalized-label">
                Tap for Personalised experiences
              </span>
              <div className="personalized-pills-row">
                <button
                  type="button"
                  className={`pill-experience ${
                    filterPreference === "women" ? "active" : ""
                  }`}
                  onClick={() =>
                    setFilterPreference(
                      filterPreference === "women" ? "" : "women"
                    )
                  }
                >
                  <span className="exp-icon">👩</span>
                  <div className="exp-text">
                    <strong>Women Travellers</strong>
                    <span>Special Offers & Safety</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`pill-experience ${
                    filterPreference === "volvo" ? "active" : ""
                  }`}
                  onClick={() =>
                    setFilterPreference(
                      filterPreference === "volvo" ? "" : "volvo"
                    )
                  }
                >
                  <span className="exp-icon">👑</span>
                  <div className="exp-text">
                    <strong>Volvo Buses</strong>
                    <span>Luxury AC Coaches</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Secure Trip Checkbox */}
            <div className="secure-trip-box">
              <label className="secure-checkbox-label">
                <input
                  type="checkbox"
                  checked={secureTrip}
                  onChange={(e) => setSecureTrip(e.target.checked)}
                />
                <span className="secure-checkmark"></span>
                <div className="secure-trip-content">
                  <div className="secure-title">
                    <strong>Always secure your trip</strong>
                    <span className="info-icon">ⓘ</span>
                  </div>
                  <span className="secure-subtitle">
                    Instant Refunds & 24/7 Customer Service
                  </span>
                </div>
              </label>
              <span className="secure-shield-badge">🛡️</span>
            </div>

            {/* Search Buses Button */}
            <button type="submit" className="btn-search-buses-coral">
              Search Buses
            </button>
          </form>
        </div>

        {/* Promotional Celebrity Banner (Screenshot 3) */}
        <div className="prabhudeva-promo-banner">
          <div className="banner-glow-content">
            <span className="banner-sub">GET UPTO ₹500 OFF ON BUSES</span>
            <div className="neon-code-box">
              CODE : PRABHUDEVA
            </div>
            <span className="terms-tiny">*T&C Apply</span>
          </div>
          <div className="banner-dancer-avatar">
            <span className="dancer-emoji">🕺</span>
          </div>
        </div>

        {/* Quick Metro & Student Pass Tiles (Screenshot 3) */}
        <div className="quick-service-tiles-grid">
          <div
            className="service-tile metro-tile"
            onClick={() => alert("Metro ticketing open: Hyderabad, Chennai, Bangalore")}
          >
            <div className="tile-icon-img">🚇</div>
            <div className="tile-info">
              <h4>Metro Ticket</h4>
              <p>Book metro instantly</p>
            </div>
            <span className="tile-arrow">›</span>
          </div>

          <div
            className="service-tile student-tile"
            onClick={() => alert("Student Pass Discount: 20% discount applied to your account!")}
          >
            <div className="tile-icon-img">🎓</div>
            <div className="tile-info">
              <h4>Student Pass</h4>
              <p>Enroll & Get 20% Off</p>
            </div>
            <span className="tile-arrow">›</span>
          </div>
        </div>

        {/* 4 Icon Action Row (Screenshot 3) */}
        <div className="four-icon-actions-row">
          <div className="action-circle-item" onClick={() => alert("Trip Security activated for your journey.")}>
            <div className="action-circle-bg red-tint">
              <span>🛡️</span>
            </div>
            <span className="action-circle-text">Trip Security</span>
          </div>

          <div
            className="action-circle-item"
            onClick={() => {
              setFilterPreference("women");
              alert("Women Zone filter enabled!");
            }}
          >
            <div className="action-circle-bg pink-tint">
              <span>👩</span>
            </div>
            <span className="action-circle-text">Women Zone</span>
          </div>

          <div className="action-circle-item" onClick={() => alert("Refer code ABHI2026 to friends & earn ₹150 in Abhicash!")}>
            <div className="action-circle-bg orange-tint">
              <span>💰</span>
            </div>
            <span className="action-circle-text">Refer & Earn</span>
          </div>

          <div className="action-circle-item" onClick={() => alert("Apply for AbhiBus Co-branded Credit Card with 10% cashback!")}>
            <div className="action-circle-bg blue-tint">
              <span>💳</span>
            </div>
            <span className="action-circle-text">Credit Card</span>
          </div>
        </div>

        {/* Offers For You Section */}
        <div className="offers-section-block">
          <div className="offers-header">
            <h3>Offers For You</h3>
            <button
              type="button"
              className="btn-view-all-offers"
              onClick={() => alert("All 12 promotional coupons loaded!")}
            >
              View All &gt;
            </button>
          </div>

          <div className="offers-cards-carousel">
            <div className="offer-mini-card">
              <span className="offer-badge-pill">FLAT 15% OFF</span>
              <h4>APSRTC & TGSRTC</h4>
              <p>Use code: <strong>RTC150</strong> on RTC routes</p>
            </div>
            <div className="offer-mini-card electric-tint">
              <span className="offer-badge-pill green">EXTRA ₹100 OFF</span>
              <h4>Fresh Bus Electric</h4>
              <p>Save on luxury eco-friendly rides</p>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      <AbhiBusBottomNav />
    </div>
  );
}

export default AbhiBusHome;
