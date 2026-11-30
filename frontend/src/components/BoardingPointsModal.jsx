import { useState, useEffect } from "react";
import { busApi } from "../services/api";
import { formatDisplayDate } from "../utils/dateUtils";

// Full dictionary of real boarding and dropping stops for all supported cities
const CITY_POINTS_CATALOG = {
  chennai: {
    boarding: [
      { id: "chn-b1", name: "Koyambedu", address: "Omni Bus Stand, Near Metro Gate 2, Chennai", time: "06:00 AM" },
      { id: "chn-b2", name: "CMBT", address: "Mofussil Bus Terminus Platform 4, Chennai", time: "06:20 AM" },
      { id: "chn-b3", name: "Guindy", address: "Near Guindy Industrial Estate Metro, Chennai", time: "06:35 AM" },
      { id: "chn-b4", name: "Tambaram", address: "Opposite Railway Station Bus Bay, Chennai", time: "06:55 AM" },
      { id: "chn-b5", name: "Perungalathur", address: "Near Perungalathur Flyover Bus Stop, Chennai", time: "07:15 AM" },
      { id: "chn-b6", name: "Sriperumbudur", address: "Toll Gate Bypass Bus Stop, Chennai", time: "07:45 AM" },
      { id: "chn-b7", name: "T Nagar", address: "Panagal Park Bus Stand, Chennai", time: "06:40 AM" },
      { id: "chn-b8", name: "Madhavaram", address: "Madhavaram Mofussil Bus Terminus, Chennai", time: "06:10 AM" }
    ],
    dropping: [
      { id: "chn-d1", name: "Koyambedu", address: "Omni Bus Stand Drop Point, Chennai", time: "05:30 AM" },
      { id: "chn-d2", name: "CMBT", address: "Platform 10, Central Terminus, Chennai", time: "05:50 AM" },
      { id: "chn-d3", name: "Guindy", address: "Guindy Kathipara Junction, Chennai", time: "06:10 AM" },
      { id: "chn-d4", name: "Tambaram", address: "Opposite Railway Station Bus Stop, Chennai", time: "06:30 AM" },
      { id: "chn-d5", name: "Central Railway Station", address: "Near Ripon Building Gate, Chennai", time: "06:50 AM" },
      { id: "chn-d6", name: "Perungalathur", address: "Perungalathur Flyover Drop Point, Chennai", time: "07:10 AM" }
    ]
  },
  bangalore: {
    boarding: [
      { id: "blr-b1", name: "Majestic", address: "Opposite City Railway Station Bus Stand, Bangalore", time: "06:30 AM" },
      { id: "blr-b2", name: "Electronic City", address: "Toll Gate 1, Hosur Main Road, Bangalore", time: "07:15 AM" },
      { id: "blr-b3", name: "Silk Board", address: "Central Silk Board Bus Stop, Bangalore", time: "07:35 AM" },
      { id: "blr-b4", name: "Madiwala", address: "Near St. John's Hospital Junction, Bangalore", time: "07:45 AM" },
      { id: "blr-b5", name: "KR Puram", address: "Near Hanging Bridge Railway Station, Bangalore", time: "08:05 AM" },
      { id: "blr-b6", name: "Hebbal", address: "Esteem Mall Bus Stop, Bellary Road, Bangalore", time: "08:25 AM" },
      { id: "blr-b7", name: "Yeshwanthpur", address: "Govardhan Theatre, Bangalore", time: "06:45 AM" },
      { id: "blr-b8", name: "Indiranagar", address: "Near Metro Pillar 80, Bangalore", time: "07:20 AM" }
    ],
    dropping: [
      { id: "blr-d1", name: "Majestic", address: "Opposite City Railway Station, Bangalore", time: "12:00 PM" },
      { id: "blr-d2", name: "Electronic City", address: "Toll Gate 1, Hosur Main Road, Bangalore", time: "11:15 AM" },
      { id: "blr-d3", name: "Silk Board", address: "Central Silk Board Junction, Bangalore", time: "11:35 AM" },
      { id: "blr-d4", name: "Madiwala", address: "Near St. John's Hospital Junction, Bangalore", time: "11:45 AM" },
      { id: "blr-d5", name: "KR Puram", address: "Near KR Puram Railway Station, Bangalore", time: "11:55 AM" },
      { id: "blr-d6", name: "Hebbal", address: "Esteem Mall Bus Stop, Bellary Road, Bangalore", time: "12:20 PM" },
      { id: "blr-d7", name: "Yeshwanthpur", address: "Near Railway Station, Bangalore", time: "12:40 PM" }
    ]
  },
  bengaluru: {
    boarding: [
      { id: "blr-b1", name: "Majestic", address: "Opposite City Railway Station Bus Stand, Bangalore", time: "06:30 AM" },
      { id: "blr-b2", name: "Electronic City", address: "Toll Gate 1, Hosur Main Road, Bangalore", time: "07:15 AM" },
      { id: "blr-b3", name: "Silk Board", address: "Central Silk Board Bus Stop, Bangalore", time: "07:35 AM" },
      { id: "blr-b4", name: "Madiwala", address: "Near St. John's Hospital Junction, Bangalore", time: "07:45 AM" },
      { id: "blr-b5", name: "KR Puram", address: "Near Hanging Bridge Railway Station, Bangalore", time: "08:05 AM" },
      { id: "blr-b6", name: "Hebbal", address: "Esteem Mall Bus Stop, Bellary Road, Bangalore", time: "08:25 AM" }
    ],
    dropping: [
      { id: "blr-d1", name: "Majestic", address: "Opposite City Railway Station, Bangalore", time: "12:00 PM" },
      { id: "blr-d2", name: "Electronic City", address: "Toll Gate 1, Hosur Main Road, Bangalore", time: "11:15 AM" },
      { id: "blr-d3", name: "Silk Board", address: "Central Silk Board Junction, Bangalore", time: "11:35 AM" },
      { id: "blr-d4", name: "Madiwala", address: "Near St. John's Hospital Junction, Bangalore", time: "11:45 AM" },
      { id: "blr-d5", name: "KR Puram", address: "Near KR Puram Railway Station, Bangalore", time: "11:55 AM" },
      { id: "blr-d6", name: "Hebbal", address: "Esteem Mall Bus Stop, Bellary Road, Bangalore", time: "12:20 PM" }
    ]
  },
  hyderabad: {
    boarding: [
      { id: "hyd-b1", name: "Miyapur", address: "Miyapur X Roads, Indian Oil Petrol Pump, Hyderabad", time: "07:00 AM" },
      { id: "hyd-b2", name: "KPHB", address: "Near Pillar No. 601, Main Road, Hyderabad", time: "07:15 AM" },
      { id: "hyd-b3", name: "Gachibowli", address: "Beside SBI ATM, Near IIIT Gate, Hyderabad", time: "07:30 AM" },
      { id: "hyd-b4", name: "Ameerpet", address: "Metro Station Pillar 1045, Hyderabad", time: "07:45 AM" },
      { id: "hyd-b5", name: "Lakdikapul", address: "Near Telephones Bhavan, Hyderabad", time: "08:00 AM" },
      { id: "hyd-b6", name: "LB Nagar", address: "Opposite Big C, Near Ring Road, Hyderabad", time: "08:30 AM" },
      { id: "hyd-b7", name: "Wipro Circle Nanakramguda", address: "Bus Stop Opposite Wipro Office, Hyderabad", time: "08:00 AM" },
      { id: "hyd-b8", name: "Kukatpally", address: "Kukatpally Y Junction, Hyderabad", time: "07:10 AM" }
    ],
    dropping: [
      { id: "hyd-d1", name: "LB Nagar", address: "Ring Road Bus Stop, Opposite Big C, Hyderabad", time: "05:00 AM" },
      { id: "hyd-d2", name: "Lakdikapul", address: "Near Telephones Bhavan, Hyderabad", time: "05:25 AM" },
      { id: "hyd-d3", name: "Ameerpet", address: "Metro Station Pillar 1045, Hyderabad", time: "05:40 AM" },
      { id: "hyd-d4", name: "KPHB", address: "Pillar No. 601, Main Road, Hyderabad", time: "06:00 AM" },
      { id: "hyd-d5", name: "Miyapur", address: "Miyapur X Roads Bus Stop, Hyderabad", time: "06:15 AM" },
      { id: "hyd-d6", name: "Gachibowli", address: "IIIT Gate Junction, Gachibowli, Hyderabad", time: "06:30 AM" },
      { id: "hyd-d7", name: "Kukatpally", address: "Kukatpally Y Junction, Hyderabad", time: "05:50 AM" }
    ]
  },
  vijayawada: {
    boarding: [
      { id: "vja-b1", name: "Benz Circle", address: "Near Hotel DV Manor, Benz Circle, Vijayawada", time: "06:30 AM" },
      { id: "vja-b2", name: "RTC Bus Stand (PNBS)", address: "Platform 12, Pandit Nehru Bus Station, Vijayawada", time: "06:50 AM" },
      { id: "vja-b3", name: "Varadhi Junction", address: "Opposite Krishna River Bridge Toll, Vijayawada", time: "07:05 AM" },
      { id: "vja-b4", name: "Mangalagiri Bypass", address: "Near AIIMS Road Junction, Vijayawada", time: "07:20 AM" },
      { id: "vja-b5", name: "Gannavaram", address: "Near Airport Highway Junction, Vijayawada", time: "07:40 AM" }
    ],
    dropping: [
      { id: "vja-d1", name: "Benz Circle", address: "Near Hotel DV Manor, Benz Circle, Vijayawada", time: "04:25 PM" },
      { id: "vja-d2", name: "Varadhi Junction", address: "Opposite Krishna River Toll, Vijayawada", time: "04:40 PM" },
      { id: "vja-d3", name: "RTC Bus Stand (PNBS)", address: "Platform 12, Pandit Nehru Bus Station, Vijayawada", time: "04:55 PM" },
      { id: "vja-d4", name: "Mangalagiri Bypass", address: "Near AIIMS Road Junction, Vijayawada", time: "05:15 PM" },
      { id: "vja-d5", name: "Gannavaram", address: "Near Airport Highway Junction, Vijayawada", time: "05:35 PM" }
    ]
  },
  coimbatore: {
    boarding: [
      { id: "cbe-b1", name: "Gandhipuram", address: "Central Bus Stand Platform 3, Coimbatore", time: "08:00 AM" },
      { id: "cbe-b2", name: "Omni Bus Stand", address: "Sathyamangalam Road, Coimbatore", time: "08:20 AM" },
      { id: "cbe-b3", name: "Hopes College", address: "Avinashi Road Bus Stop, Coimbatore", time: "08:40 AM" },
      { id: "cbe-b4", name: "Singanallur", address: "Trichy Road Bus Stop, Coimbatore", time: "09:00 AM" }
    ],
    dropping: [
      { id: "cbe-d1", name: "Gandhipuram", address: "Central Bus Stand, Coimbatore", time: "02:00 PM" },
      { id: "cbe-d2", name: "Omni Bus Stand", address: "Sathyamangalam Road, Coimbatore", time: "02:15 PM" },
      { id: "cbe-d3", name: "Hopes College", address: "Avinashi Road Bus Stop, Coimbatore", time: "02:30 PM" },
      { id: "cbe-d4", name: "Singanallur", address: "Trichy Road Bus Stop, Coimbatore", time: "02:45 PM" }
    ]
  }
};

function getLocalStops(city, type = "boarding") {
  if (!city) return [];
  const key = city.trim().toLowerCase();
  for (const c of Object.keys(CITY_POINTS_CATALOG)) {
    if (key.includes(c) || c.includes(key)) {
      return CITY_POINTS_CATALOG[c][type] || [];
    }
  }
  return [
    { id: `${key}-1`, name: `${city} Main Bus Stand`, address: `Central Bus Stand, ${city}`, time: "06:00 AM" },
    { id: `${key}-2`, name: `${city} Railway Station Junction`, address: `Railway Station Road, ${city}`, time: "06:30 AM" },
    { id: `${key}-3`, name: `${city} Highway Bypass`, address: `National Highway Toll Bypass, ${city}`, time: "07:00 AM" }
  ];
}

function BoardingPointsModal({
  isOpen,
  onClose,
  bus,
  initialBoarding = "",
  initialDropping = "",
  onSelectBoardingPoint,
}) {
  const [activeTab, setActiveTab] = useState("boarding"); // 'boarding' | 'dropping'
  const [boardingPoints, setBoardingPoints] = useState([]);
  const [droppingPoints, setDroppingPoints] = useState([]);
  const [selectedBoarding, setSelectedBoarding] = useState(initialBoarding);
  const [selectedDropping, setSelectedDropping] = useState(initialDropping);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingPoints, setLoadingPoints] = useState(false);
  const [switchNotice, setSwitchNotice] = useState("");

  const sourceCity = bus?.source || "Source";
  const destCity = bus?.destination || "Destination";

  // Pre-fill stops immediately on mount / open so the UI is NEVER blank or stale
  useEffect(() => {
    if (!isOpen || !bus) return;

    const localBps = getLocalStops(sourceCity, "boarding");
    const localDps = getLocalStops(destCity, "dropping");

    setBoardingPoints(localBps);
    setDroppingPoints(localDps);

    // CRITICAL: Ensure selectedBoarding belongs strictly to sourceCity stops!
    const isBpValid = localBps.some(pt => pt.name === selectedBoarding);
    if (!isBpValid && localBps.length > 0) {
      const matchInitial = initialBoarding && localBps.some(pt => pt.name === initialBoarding) ? initialBoarding : null;
      setSelectedBoarding(matchInitial || localBps[0].name);
    }

    // CRITICAL: Ensure selectedDropping belongs strictly to destCity stops!
    const isDpValid = localDps.some(pt => pt.name === selectedDropping);
    if (!isDpValid && localDps.length > 0) {
      const matchInitial = initialDropping && localDps.some(pt => pt.name === initialDropping) ? initialDropping : null;
      setSelectedDropping(matchInitial || localDps[0].name);
    }

    setActiveTab("boarding");
    setSearchQuery("");

    // Enrich from backend API if available
    let isMounted = true;
    setLoadingPoints(true);

    async function fetchPoints() {
      try {
        const data = await busApi.getRoutePoints(sourceCity, destCity);
        if (isMounted && data) {
          const bps = data.boarding_points || [];
          const dps = data.dropping_points || [];
          if (bps.length > 0) {
            setBoardingPoints(bps);
            // Verify selectedBoarding belongs to source city points
            setSelectedBoarding(prev => {
              if (bps.some(pt => pt.name === prev)) return prev;
              return bps[0].name;
            });
          }
          if (dps.length > 0) {
            setDroppingPoints(dps);
            // Verify selectedDropping belongs to destination city points
            setSelectedDropping(prev => {
              if (dps.some(pt => pt.name === prev)) return prev;
              return dps[0].name;
            });
          }
        }
      } catch (err) {
        console.warn("Backend route points query failed; using local certified points catalog.");
      } finally {
        if (isMounted) setLoadingPoints(false);
      }
    }

    fetchPoints();

    return () => {
      isMounted = false;
    };
  }, [isOpen, sourceCity, destCity, initialBoarding, initialDropping]);

  if (!isOpen || !bus) return null;

  const currentList = activeTab === "boarding" ? boardingPoints : droppingPoints;

  const filteredPoints = currentList.filter(
    (pt) =>
      pt.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (pt.address && pt.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelectPoint = (pointName) => {
    if (activeTab === "boarding") {
      setSelectedBoarding(pointName);
      setSwitchNotice(`✓ Boarding confirmed: ${pointName}. Now select your Dropping stop in ${destCity}.`);
      // Auto-advance to dropping tab with smooth transition
      setTimeout(() => {
        setActiveTab("dropping");
        setSearchQuery("");
        setSwitchNotice("");
      }, 400);
    } else {
      setSelectedDropping(pointName);
      setSwitchNotice(`✓ Dropping confirmed: ${pointName}`);
      setTimeout(() => setSwitchNotice(""), 3000);
    }
  };

  const handleCtaClick = () => {
    if (activeTab === "boarding") {
      // Advance to dropping points selection
      setActiveTab("dropping");
      setSearchQuery("");
      return;
    }

    // Both tabs completed: validate and proceed
    const finalBoarding = selectedBoarding || (boardingPoints[0] ? boardingPoints[0].name : `${sourceCity} Main Bus Stand`);
    const finalDropping = selectedDropping || (droppingPoints[0] ? droppingPoints[0].name : `${destCity} Main Bus Stand`);

    onSelectBoardingPoint(finalBoarding, finalDropping);
  };

  return (
    <div className="boarding-modal-overlay">
      <div className="boarding-modal-sheet">
        {/* Modal Top Header */}
        <div className="boarding-modal-header">
          <div className="modal-title-left">
            <h3>📍 Select Boarding & Dropping Points</h3>
            <p className="modal-bus-sub">
              {bus.bus_name || "ABHI BUS"} • <strong>{sourceCity}</strong> → <strong>{destCity}</strong> • 📅 {formatDisplayDate(bus.travelDate || localStorage.getItem("abhi_bus_travel_date")) || "Today"} (₹{Math.round(bus.fare)}/seat)
            </p>
          </div>
          <button type="button" className="btn-modal-close" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        {/* Step-by-Step Tabs */}
        <div className="boarding-modal-tabs">
          <button
            type="button"
            className={`bm-tab-btn ${activeTab === "boarding" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("boarding");
              setSearchQuery("");
            }}
          >
            <span className={`tab-step-dot ${selectedBoarding ? "done" : ""}`}>
              {selectedBoarding ? "✓" : "1"}
            </span>
            <span>Boarding: <strong>{sourceCity}</strong> ({boardingPoints.length})</span>
          </button>

          <button
            type="button"
            className={`bm-tab-btn ${activeTab === "dropping" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("dropping");
              setSearchQuery("");
            }}
          >
            <span className={`tab-step-dot ${selectedDropping ? "done" : ""}`}>
              {selectedDropping ? "✓" : "2"}
            </span>
            <span>Dropping: <strong>{destCity}</strong> ({droppingPoints.length})</span>
          </button>
        </div>

        {/* Dynamic Transition Notice Banner */}
        {switchNotice && (
          <div className="alert-box alert-success" style={{ margin: "10px 16px 0 16px", padding: "8px 14px", fontSize: "0.85rem" }}>
            {switchNotice}
          </div>
        )}

        {/* Search bar */}
        <div className="boarding-modal-search">
          <span className="search-ico">🔍</span>
          <input
            type="text"
            placeholder={`Search ${activeTab === "boarding" ? sourceCity : destCity} stops...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Radio List of Stops */}
        <div className="boarding-modal-list">
          {loadingPoints && boardingPoints.length === 0 ? (
            <div className="points-loading-state" style={{ padding: "30px", textAlign: "center" }}>
              <span className="spinner"></span> Loading {activeTab === "boarding" ? sourceCity : destCity} locations...
            </div>
          ) : filteredPoints.length === 0 ? (
            <div style={{ padding: "30px", textAlign: "center", color: "#64748b" }}>
              No points match "{searchQuery}" in {activeTab === "boarding" ? sourceCity : destCity}
            </div>
          ) : (
            filteredPoints.map((point) => {
              const isSelected =
                activeTab === "boarding"
                  ? selectedBoarding === point.name
                  : selectedDropping === point.name;

              return (
                <div
                  key={point.id || point.name}
                  className={`boarding-item-row ${isSelected ? "selected" : ""}`}
                  onClick={() => handleSelectPoint(point.name)}
                >
                  <div className="b-radio-icon">
                    <span className={`custom-radio ${isSelected ? "checked" : ""}`}>
                      {isSelected && <span className="radio-dot"></span>}
                    </span>
                  </div>

                  <div className="b-info-group">
                    <strong className="stop-name-bold">{point.name}</strong>
                    <span className="stop-address-sub">{point.address}</span>
                  </div>

                  <div className="b-time-col">
                    <span className="stop-time-bold">{point.time || "Scheduled"}</span>
                    <span className="stop-date-sub">{activeTab === "boarding" ? "Pickup" : "Drop"}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Notice */}
        <div className="modal-recline-notice">
          ℹ️ {activeTab === "boarding"
            ? `Select your pickup stop in ${sourceCity}. Clicking a stop advances to dropping location.`
            : `Select your drop-off stop in ${destCity} to complete booking.`}
        </div>

        {/* Bottom CTA Bar */}
        <div className="boarding-modal-footer">
          <div className="selected-point-feedback">
            <div className="pickup-drop-summary">
              <span className="label-text">1. Boarding ({sourceCity}): </span>
              <strong style={{ color: selectedBoarding ? "#16a34a" : "#dc2626" }}>
                {selectedBoarding || "Not selected yet"}
              </strong>
            </div>
            <div className="pickup-drop-summary">
              <span className="label-text">2. Dropping ({destCity}): </span>
              <strong style={{ color: selectedDropping ? "#16a34a" : "#dc2626" }}>
                {selectedDropping || "Not selected yet"}
              </strong>
            </div>
          </div>

          <button
            type="button"
            className="btn-modal-confirm-seats"
            onClick={handleCtaClick}
          >
            {activeTab === "boarding"
              ? `Next: Select Dropping in ${destCity} ➔`
              : "✓ Confirm & Proceed to Passenger Details ➔"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default BoardingPointsModal;
