import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { busApi } from "../services/api";
import BoardingPointsModal from "../components/BoardingPointsModal";

function AbhiBusSearchResults() {
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const sourceParam = queryParams.get("source") || location.state?.source || "Chennai";
  const destParam = queryParams.get("destination") || location.state?.destination || "Bangalore";
  const dateParam = queryParams.get("date") || "Sun, 29 Nov 2026";

  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilterTab, setActiveFilterTab] = useState("boarding");
  const [selectedPickupLocation, setSelectedPickupLocation] = useState("All");
  const [selectedTag, setSelectedTag] = useState("All");

  // State for the Boarding Points Popup Modal
  const [selectedBusForModal, setSelectedBusForModal] = useState(null);
  const [isBoardingModalOpen, setIsBoardingModalOpen] = useState(false);

  // Dynamic stops directory
  const getCityStops = (cityName, type) => {
    const c = (cityName || "").toLowerCase();
    if (c.includes("chennai")) return type === "boarding" ? ["Koyambedu", "CMBT", "Guindy", "Tambaram", "Perungalathur"] : ["Koyambedu", "CMBT", "Guindy", "Tambaram", "Central Station"];
    if (c.includes("bangalore") || c.includes("bengaluru")) return ["Majestic", "Electronic City", "Silk Board", "Madiwala", "KR Puram", "Hebbal"];
    if (c.includes("hyderabad")) return ["Miyapur", "Kphb", "Gachibowli", "Lb Nagar", "Ameerpet", "Lakdikapul"];
    if (c.includes("vijayawada")) return ["Benz Circle", "Varadhi Junction", "RTC Bus Stand", "Mangalagiri Bypass", "Gannavaram"];
    if (c.includes("coimbatore")) return ["Gandhipuram", "Omni Bus Stand", "Hopes College", "Singanallur"];
    return [`${cityName} Main Stand`, `${cityName} Railway Junction`, `${cityName} Bypass`];
  };

  const currentStops = activeFilterTab === "boarding" 
    ? ["All", ...getCityStops(sourceParam, "boarding")]
    : activeFilterTab === "dropping"
    ? ["All", ...getCityStops(destParam, "dropping")]
    : ["All", "APSRTC", "TGSRTC", "Fresh Bus Electric", "ABHI BUS Express"];

  const staticAbhiBuses = [
    {
      route_id: 101,
      bus_id: 1,
      bus_name: "Fresh Bus Electric",
      is_electric: true,
      is_assured: true,
      rating: "4.6",
      ratings_count: "1,191",
      bus_type: "AC Seater/Sleeper (2 + 1)",
      departure_time: "09:10",
      duration: "7h 45m",
      arrival_time: "16:55",
      fare: 349,
      available_seats: 14,
      total_seats: 40,
      source: sourceParam,
      destination: destParam,
      tags: ["Brand New Bus*", "Bus Safety Check", "Photos"],
      amenities: ["3 Single Berths (LB-3)", "Free Snacks", "Helpful Staff"],
      offers: [
        "Get 15% off auto-applied on Return trip!",
        "Guaranteed Free Ticket after 4 trip(s)",
      ],
      is_top_rated: true,
    },
    {
      route_id: 102,
      bus_id: 2,
      bus_name: "APSRTC (Andhra Pradesh State Road Transport)",
      operator_type: "rtc",
      logo: "🏛️",
      rating: "4.3",
      ratings_count: "698K",
      bus_type: "Super Luxury (2 + 2) Non-AC / Garuda AC",
      departure_time: "06:30",
      duration: "6h 15m",
      arrival_time: "12:45",
      fare: 393,
      available_seats: 94,
      total_seats: 45,
      source: sourceParam,
      destination: destParam,
      tags: ["New Buses", "Bus Photos", "Tracking"],
      discount_banner: "25% off for Senior Citizens",
      summary_text: "94 buses, 1848 seats available",
    },
    {
      route_id: 103,
      bus_id: 3,
      bus_name: "TGSRTC (Telangana State Road Transport)",
      operator_type: "rtc",
      logo: "🏛️",
      rating: "4.2",
      ratings_count: "303K",
      bus_type: "Rajadhani AC Sleeper / Express",
      departure_time: "07:15",
      duration: "6h 30m",
      arrival_time: "13:45",
      fare: 440,
      available_seats: 66,
      total_seats: 42,
      source: sourceParam,
      destination: destParam,
      tags: ["New Buses", "Bus Photos", "Tracking"],
      discount_banner: "Save upto ₹300 on TGSRTC bookings. Code: TGSRTC",
      summary_text: "66 buses, 1762 seats available",
    },
  ];

  useEffect(() => {
    async function loadBuses() {
      setLoading(true);
      try {
        const backendBuses = await busApi.search(sourceParam, destParam);
        const list = Array.isArray(backendBuses) ? backendBuses : [];

        if (list.length > 0) {
          const formattedDbBuses = list.map((b) => ({
            ...b,
            fare: Number(b.fare) || 500,
            available_seats: b.total_seats ? b.total_seats - 4 : 28,
            duration: "6h 30m",
            is_assured: true,
            rating: "4.5",
            ratings_count: "2,340",
            tags: ["Verified Operator", "Live Tracking"],
            amenities: ["AC Sleeper", "Charging Point", "Emergency Exit"],
          }));
          setBuses([...staticAbhiBuses, ...formattedDbBuses]);
        } else {
          setBuses(staticAbhiBuses);
        }
      } catch (e) {
        setBuses(staticAbhiBuses);
      } finally {
        setLoading(false);
      }
    }

    loadBuses();
  }, [sourceParam, destParam]);

  // When clicking on a bus to book seats, first open Boarding Points popup!
  const handleOpenBoardingPopup = (bus) => {
    setSelectedBusForModal(bus);
    setIsBoardingModalOpen(true);
  };

  // After boarding point is chosen in popup, seats appear!
  const handleBoardingConfirmed = (boardingPoint, droppingPoint) => {
    setIsBoardingModalOpen(false);
    navigate(`/select-seats/${selectedBusForModal.route_id}`, {
      state: {
        bus: selectedBusForModal,
        boardingPoint,
        droppingPoint,
      },
    });
  };

  const filteredBuses = buses.filter((b) => {
    if (selectedTag === "AC") {
      return b.bus_type && b.bus_type.toLowerCase().includes("ac");
    }
    if (selectedTag === "Sleeper") {
      return b.bus_type && b.bus_type.toLowerCase().includes("sleeper");
    }
    return true;
  });

  return (
    <div className="abhibus-results-page-layout">
      {/* Top Green Banner (Screenshot 5) */}
      <header className="results-green-header">
        <div className="green-header-content">
          <button
            type="button"
            className="btn-back-white"
            onClick={() => navigate("/")}
            title="Back to search"
          >
            ←
          </button>
          <div className="header-route-info">
            <h2>Total {filteredBuses.length * 52 + 17} Buses</h2>
            <p className="route-cities-line">
              {sourceParam} → {destParam}
            </p>
            <span className="route-date-sub">{dateParam}</span>
          </div>
          <button
            type="button"
            className="btn-edit-search"
            onClick={() => navigate("/")}
            title="Edit route"
          >
            ✎
          </button>
        </div>
      </header>

      {/* Featured Partner Promotional Banner (Screenshot 5) */}
      <div className="featured-partner-bar">
        <div className="partner-card zingbus-card">
          <span className="partner-logo-chip zingbus-badge">Z</span>
          <div className="partner-text">
            <strong>ZingBus</strong>
            <span>Featured Partner</span>
          </div>
        </div>

        <div className="partner-card vrl-card">
          <span className="partner-logo-chip vrl-badge">V</span>
          <div className="partner-text">
            <strong>VIJAYANAND TRAVELS</strong>
            <span className="discount-code-tag">GET 10% OFF: VRL10</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs Row (Screenshot 5) */}
      <div className="results-filter-tabs-strip">
        <div className="filter-category-tabs">
          <button
            type="button"
            className={`tab-link ${activeFilterTab === "boarding" ? "active" : ""}`}
            onClick={() => setActiveFilterTab("boarding")}
          >
            Boarding Points
          </button>
          <button
            type="button"
            className={`tab-link ${activeFilterTab === "dropping" ? "active" : ""}`}
            onClick={() => setActiveFilterTab("dropping")}
          >
            Dropping Points
          </button>
          <button
            type="button"
            className={`tab-link ${activeFilterTab === "operators" ? "active" : ""}`}
            onClick={() => setActiveFilterTab("operators")}
          >
            Operators
          </button>
        </div>

        {/* Quick Location Chips */}
        <div className="location-pills-scroll">
          {currentStops.map((loc) => (
            <button
              key={loc}
              type="button"
              className={`loc-pill ${
                selectedPickupLocation === loc ? "active" : ""
              }`}
              onClick={() => setSelectedPickupLocation(loc)}
            >
              {loc === currentStops[1] ? `Popular ${loc}` : loc}
            </button>
          ))}
        </div>
      </div>

      {/* Bus Cards List */}
      <main className="results-cards-list-container">
        {loading ? (
          <div className="results-loading-state">
            <div className="abhibus-red-spinner"></div>
            <p>Searching verified buses on {sourceParam} → {destParam}...</p>
          </div>
        ) : (
          filteredBuses.map((bus) => {
            const isRtc = bus.operator_type === "rtc";

            return (
              <div
                key={bus.route_id}
                className="abhibus-card-card"
                onClick={() => handleOpenBoardingPopup(bus)}
              >
                {/* RTC Format Card */}
                {isRtc ? (
                  <div className="rtc-bus-layout">
                    <div className="rtc-top-row">
                      <div className="rtc-title-group">
                        <span className="rtc-emblem">🏛️</span>
                        <div>
                          <h3 className="bus-title-name">{bus.bus_name}</h3>
                          <span className="rtc-summary-sub">
                            {bus.summary_text}
                          </span>
                        </div>
                      </div>

                      <div className="rtc-rating-price">
                        <span className="rtc-rating-badge">
                          ★ {bus.rating} <small>({bus.ratings_count})</small>
                        </span>
                        <div className="rtc-price-tag">
                          Starts @ <strong>₹{bus.fare}</strong>
                        </div>
                      </div>
                    </div>

                    {bus.discount_banner && (
                      <div className="rtc-discount-strip">
                        <span>🏷️ {bus.discount_banner}</span>
                      </div>
                    )}

                    <div className="rtc-features-footer">
                      <div className="feature-tags-row">
                        {bus.tags.map((t) => (
                          <span key={t} className="rtc-tag-item">
                            ✓ {t}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="btn-rtc-select-seats"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenBoardingPopup(bus);
                        }}
                      >
                        Select Seats ⌄
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Private Luxury / Fresh Bus Electric Card */
                  <div className="private-bus-layout">
                    <div className="private-top-bar">
                      <div className="assured-badge-box">
                        <span className="shield-icon">🛡️</span>
                        <strong>Abhi Assured</strong>
                      </div>
                      {bus.is_top_rated && (
                        <div className="top-rated-pill">
                          <span>⭐ Top Rated</span>
                          <span className="score-num">
                            ★ {bus.rating} ({bus.ratings_count})
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="operator-heading-row">
                      <div>
                        <h3 className="bus-title-name">
                          {bus.bus_name}{" "}
                          {bus.is_electric && (
                            <span className="electric-tag">⚡ Electric</span>
                          )}
                        </h3>
                        <span className="bus-configuration-sub">
                          {bus.bus_type}
                        </span>
                      </div>
                      <div className="from-price-box">
                        <span className="from-label">From</span>
                        <span className="price-bold">₹{bus.fare}</span>
                      </div>
                    </div>

                    {bus.amenities && (
                      <div className="amenities-text-line">
                        {bus.amenities.join(" • ")}
                      </div>
                    )}

                    <div className="timings-grid-row">
                      <div className="timing-box">
                        <span className="t-time">{bus.departure_time}</span>
                        <span className="t-city">{sourceParam}</span>
                      </div>

                      <div className="duration-track">
                        <span className="duration-text">{bus.duration}</span>
                        <div className="track-line">
                          <span className="t-dot"></span>
                          <span className="t-bar"></span>
                          <span className="t-dot"></span>
                        </div>
                      </div>

                      <div className="timing-box arrival-box">
                        <span className="t-time">{bus.arrival_time}</span>
                        <span className="t-city">{destParam}</span>
                      </div>
                    </div>

                    <div className="available-seats-pill-row">
                      <span className="seats-available-highlight">
                        💺 {bus.available_seats} Seats Available &gt;
                      </span>
                    </div>

                    {bus.offers && (
                      <div className="card-offers-box">
                        {bus.offers.map((offer, idx) => (
                          <div key={idx} className="offer-row-single">
                            <span className="offer-ico">🎁</span>
                            <span className="offer-desc">{offer}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="card-footer-pills-row">
                      {bus.tags.map((tag) => (
                        <span key={tag} className="tag-outline-pill">
                          ✓ {tag}
                        </span>
                      ))}
                      <button
                        type="button"
                        className="btn-card-choose-seats"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenBoardingPopup(bus);
                        }}
                      >
                        Choose Seats ➔
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </main>

      {/* Floating Bottom Filter Bar */}
      <div className="floating-bottom-filter-bar">
        <div className="quick-filter-pills">
          <button
            type="button"
            className={`filter-btn-pill ${selectedTag === "AC" ? "active" : ""}`}
            onClick={() => setSelectedTag(selectedTag === "AC" ? "All" : "AC")}
          >
            ❄️ AC
          </button>
          <button
            type="button"
            className={`filter-btn-pill ${
              selectedTag === "Sleeper" ? "active" : ""
            }`}
            onClick={() =>
              setSelectedTag(selectedTag === "Sleeper" ? "All" : "Sleeper")
            }
          >
            🛏️ Sleeper
          </button>
          <button
            type="button"
            className="filter-btn-pill"
            onClick={() => alert("Restroom equipped buses highlighted")}
          >
            🚻 Toilet
          </button>
        </div>

        <button
          type="button"
          className="btn-sort-filter-red"
          onClick={() => alert("Sort by: Price, Rating, Timings")}
        >
          <span>⚙️ Sort & Filters</span>
        </button>
      </div>

      {/* Boarding Points Popup Modal: pops up when selecting booking seats, and after that seats appear! */}
      <BoardingPointsModal
        isOpen={isBoardingModalOpen}
        onClose={() => setIsBoardingModalOpen(false)}
        bus={selectedBusForModal}
        onSelectBoardingPoint={handleBoardingConfirmed}
      />
    </div>
  );
}

export default AbhiBusSearchResults;
