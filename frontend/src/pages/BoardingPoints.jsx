import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { busApi } from "../services/api";
import { formatDisplayDate } from "../utils/dateUtils";

const CITY_POINTS_CATALOG = {
  chennai: {
    boarding: [
      { id: "chn-b1", name: "Koyambedu", address: "Omni Bus Stand, Near Metro Gate 2, Chennai", time: "06:00 AM", date: "29 Nov" },
      { id: "chn-b2", name: "CMBT", address: "Mofussil Bus Terminus Platform 4, Chennai", time: "06:20 AM", date: "29 Nov" },
      { id: "chn-b3", name: "Guindy", address: "Near Guindy Industrial Estate Metro, Chennai", time: "06:35 AM", date: "29 Nov" },
      { id: "chn-b4", name: "Tambaram", address: "Opposite Railway Station Bus Bay, Chennai", time: "06:55 AM", date: "29 Nov" },
      { id: "chn-b5", name: "Perungalathur", address: "Near Perungalathur Flyover Bus Stop, Chennai", time: "07:15 AM", date: "29 Nov" },
      { id: "chn-b6", name: "Sriperumbudur", address: "Toll Gate Bypass Bus Stop, Chennai", time: "07:45 AM", date: "29 Nov" }
    ],
    dropping: [
      { id: "chn-d1", name: "Koyambedu", address: "Omni Bus Stand Drop Point, Chennai", time: "05:30 AM", date: "29 Nov" },
      { id: "chn-d2", name: "CMBT", address: "Platform 10, Central Terminus, Chennai", time: "05:50 AM", date: "29 Nov" },
      { id: "chn-d3", name: "Guindy", address: "Guindy Kathipara Junction, Chennai", time: "06:10 AM", date: "29 Nov" },
      { id: "chn-d4", name: "Tambaram", address: "Opposite Railway Station Bus Stop, Chennai", time: "06:30 AM", date: "29 Nov" },
      { id: "chn-d5", name: "Central Railway Station", address: "Near Ripon Building Gate, Chennai", time: "06:50 AM", date: "29 Nov" }
    ]
  },
  bangalore: {
    boarding: [
      { id: "blr-b1", name: "Majestic", address: "Opposite City Railway Station Bus Stand, Bangalore", time: "06:30 AM", date: "29 Nov" },
      { id: "blr-b2", name: "Electronic City", address: "Toll Gate 1, Hosur Main Road, Bangalore", time: "07:15 AM", date: "29 Nov" },
      { id: "blr-b3", name: "Silk Board", address: "Central Silk Board Bus Stop, Bangalore", time: "07:35 AM", date: "29 Nov" },
      { id: "blr-b4", name: "Madiwala", address: "Near St. John's Hospital Junction, Bangalore", time: "07:45 AM", date: "29 Nov" },
      { id: "blr-b5", name: "KR Puram", address: "Near Hanging Bridge Railway Station, Bangalore", time: "08:05 AM", date: "29 Nov" },
      { id: "blr-b6", name: "Hebbal", address: "Esteem Mall Bus Stop, Bellary Road, Bangalore", time: "08:25 AM", date: "29 Nov" }
    ],
    dropping: [
      { id: "blr-d1", name: "Majestic", address: "Opposite City Railway Station, Bangalore", time: "12:00 PM", date: "29 Nov" },
      { id: "blr-d2", name: "Electronic City", address: "Toll Gate 1, Hosur Main Road, Bangalore", time: "11:15 AM", date: "29 Nov" },
      { id: "blr-d3", name: "Silk Board", address: "Central Silk Board Junction, Bangalore", time: "11:35 AM", date: "29 Nov" },
      { id: "blr-d4", name: "Madiwala", address: "Near St. John's Hospital Junction, Bangalore", time: "11:45 AM", date: "29 Nov" },
      { id: "blr-d5", name: "KR Puram", address: "Near KR Puram Railway Station, Bangalore", time: "11:55 AM", date: "29 Nov" },
      { id: "blr-d6", name: "Hebbal", address: "Esteem Mall Bus Stop, Bellary Road, Bangalore", time: "12:20 PM", date: "29 Nov" }
    ]
  },
  hyderabad: {
    boarding: [
      { id: "hyd-b1", name: "Miyapur", address: "Miyapur X Roads, Indian Oil Petrol Pump, Hyderabad", time: "07:00 AM", date: "29 Nov" },
      { id: "hyd-b2", name: "KPHB", address: "Near Pillar No. 601, Main Road, Hyderabad", time: "07:15 AM", date: "29 Nov" },
      { id: "hyd-b3", name: "Gachibowli", address: "Beside SBI ATM, Near IIIT Gate, Hyderabad", time: "07:30 AM", date: "29 Nov" },
      { id: "hyd-b4", name: "Ameerpet", address: "Metro Station Pillar 1045, Hyderabad", time: "07:45 AM", date: "29 Nov" },
      { id: "hyd-b5", name: "Lakdikapul", address: "Near Telephones Bhavan, Hyderabad", time: "08:00 AM", date: "29 Nov" },
      { id: "hyd-b6", name: "LB Nagar", address: "Opposite Big C, Near Ring Road, Hyderabad", time: "08:30 AM", date: "29 Nov" }
    ],
    dropping: [
      { id: "hyd-d1", name: "LB Nagar", address: "Ring Road Bus Stop, Opposite Big C, Hyderabad", time: "05:00 AM", date: "29 Nov" },
      { id: "hyd-d2", name: "Lakdikapul", address: "Near Telephones Bhavan, Hyderabad", time: "05:25 AM", date: "29 Nov" },
      { id: "hyd-d3", name: "Ameerpet", address: "Metro Station Pillar 1045, Hyderabad", time: "05:40 AM", date: "29 Nov" },
      { id: "hyd-d4", name: "KPHB", address: "Pillar No. 601, Main Road, Hyderabad", time: "06:00 AM", date: "29 Nov" },
      { id: "hyd-d5", name: "Miyapur", address: "Miyapur X Roads Bus Stop, Hyderabad", time: "06:15 AM", date: "29 Nov" },
      { id: "hyd-d6", name: "Gachibowli", address: "IIIT Gate Junction, Gachibowli, Hyderabad", time: "06:30 AM", date: "29 Nov" }
    ]
  },
  vijayawada: {
    boarding: [
      { id: "vja-b1", name: "Benz Circle", address: "Near Hotel DV Manor, Benz Circle, Vijayawada", time: "06:30 AM", date: "29 Nov" },
      { id: "vja-b2", name: "RTC Bus Stand (PNBS)", address: "Platform 12, Pandit Nehru Bus Station, Vijayawada", time: "06:50 AM", date: "29 Nov" },
      { id: "vja-b3", name: "Varadhi Junction", address: "Opposite Krishna River Bridge Toll, Vijayawada", time: "07:05 AM", date: "29 Nov" },
      { id: "vja-b4", name: "Mangalagiri Bypass", address: "Near AIIMS Road Junction, Vijayawada", time: "07:20 AM", date: "29 Nov" },
      { id: "vja-b5", name: "Gannavaram", address: "Near Airport Highway Junction, Vijayawada", time: "07:40 AM", date: "29 Nov" }
    ],
    dropping: [
      { id: "vja-d1", name: "Benz Circle", address: "Near Hotel DV Manor, Benz Circle, Vijayawada", time: "04:25 PM", date: "29 Nov" },
      { id: "vja-d2", name: "Varadhi Junction", address: "Opposite Krishna River Toll, Vijayawada", time: "04:40 PM", date: "29 Nov" },
      { id: "vja-d3", name: "RTC Bus Stand (PNBS)", address: "Platform 12, Pandit Nehru Bus Station, Vijayawada", time: "04:55 PM", date: "29 Nov" },
      { id: "vja-d4", name: "Mangalagiri Bypass", address: "Near AIIMS Road Junction, Vijayawada", time: "05:15 PM", date: "29 Nov" },
      { id: "vja-d5", name: "Gannavaram", address: "Near Airport Highway Junction, Vijayawada", time: "05:35 PM", date: "29 Nov" }
    ]
  }
};

function getLocalPoints(city, type = "boarding") {
  if (!city) return [];
  const key = city.trim().toLowerCase();
  for (const c of Object.keys(CITY_POINTS_CATALOG)) {
    if (key.includes(c) || c.includes(key)) {
      return CITY_POINTS_CATALOG[c][type] || [];
    }
  }
  return [
    { id: `${key}-1`, name: `${city} Main Bus Stand`, address: `Central Bus Stand, ${city}`, time: "06:00 AM", date: "29 Nov" },
    { id: `${key}-2`, name: `${city} Railway Station`, address: `Station Junction, ${city}`, time: "06:30 AM", date: "29 Nov" }
  ];
}

function BoardingPoints() {
  const { routeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const bus = location.state?.bus || {
    route_id: routeId || 7,
    bus_name: "ABHI BUS Express",
    source: "Chennai",
    destination: "Bangalore",
    departure_time: "06:00 AM",
    fare: 500,
    bus_type: "AC Sleeper (2 + 1)",
  };

  const [activeTab, setActiveTab] = useState("boarding");
  const [boardingPoints, setBoardingPoints] = useState(() => getLocalPoints(bus.source, "boarding"));
  const [droppingPoints, setDroppingPoints] = useState(() => getLocalPoints(bus.destination, "dropping"));
  const [selectedBoarding, setSelectedBoarding] = useState(() => {
    const list = getLocalPoints(bus.source, "boarding");
    return list[0] ? list[0].name : `${bus.source} Main Stand`;
  });
  const [selectedDropping, setSelectedDropping] = useState(() => {
    const list = getLocalPoints(bus.destination, "dropping");
    return list[0] ? list[0].name : `${bus.destination} Main Stand`;
  });
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const bps = getLocalPoints(bus.source, "boarding");
    const dps = getLocalPoints(bus.destination, "dropping");
    setBoardingPoints(bps);
    setDroppingPoints(dps);
    if (bps.length > 0 && !bps.some(pt => pt.name === selectedBoarding)) {
      setSelectedBoarding(bps[0].name);
    }
    if (dps.length > 0 && !dps.some(pt => pt.name === selectedDropping)) {
      setSelectedDropping(dps[0].name);
    }

    busApi.getRoutePoints(bus.source, bus.destination)
      .then((data) => {
        if (data?.boarding_points?.length > 0) {
          setBoardingPoints(data.boarding_points);
          setSelectedBoarding(prev => data.boarding_points.some(pt => pt.name === prev) ? prev : data.boarding_points[0].name);
        }
        if (data?.dropping_points?.length > 0) {
          setDroppingPoints(data.dropping_points);
          setSelectedDropping(prev => data.dropping_points.some(pt => pt.name === prev) ? prev : data.dropping_points[0].name);
        }
      })
      .catch(() => {});
  }, [bus.source, bus.destination]);

  const currentList = activeTab === "boarding" ? boardingPoints : droppingPoints;

  const filteredPoints = currentList.filter(
    (pt) =>
      pt.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pt.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContinue = () => {
    navigate(`/select-seats/${bus.route_id}`, {
      state: {
        bus,
        boardingPoint: selectedBoarding,
        droppingPoint: selectedDropping,
      },
    });
  };

  return (
    <div className="boarding-points-layout">
      {/* Top Header Bar */}
      <header className="boarding-top-header">
        <button
          type="button"
          className="btn-back-icon"
          onClick={() => navigate(-1)}
          title="Back"
        >
          ←
        </button>
        <div className="header-trip-meta">
          <h2>
            {bus.source} → {bus.destination}
          </h2>
          <p>
            {formatDisplayDate(bus.travelDate || localStorage.getItem("abhi_bus_travel_date")) || "Today"}, {bus.departure_time} | {bus.bus_name}
          </p>
        </div>
      </header>

      {/* Boarding vs Dropping Tabs */}
      <div className="boarding-tabs-bar">
        <button
          type="button"
          className={`b-tab-btn ${activeTab === "boarding" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("boarding");
            setSearchQuery("");
          }}
        >
          <span className="check-icon">✓</span> Boarding: {bus.source} ({boardingPoints.length})
        </button>
        <button
          type="button"
          className={`b-tab-btn ${activeTab === "dropping" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("dropping");
            setSearchQuery("");
          }}
        >
          <span className="check-icon">✓</span> Dropping: {bus.destination} ({droppingPoints.length})
        </button>
      </div>

      <main className="boarding-content-container">
        {/* Map View Banner */}
        <div
          className="map-view-banner-card"
          onClick={() => alert(`GPS Map view: Viewing nearest boarding points in ${bus.source}.`)}
        >
          <div className="map-view-left">
            <span className="map-pin-icon">📍</span>
            <div>
              <strong>Map View</strong>
              <p>Easily locate nearest boarding points in {bus.source}</p>
            </div>
          </div>
          <span className="arrow-red">&gt;</span>
        </div>

        {/* Search Input Bar */}
        <div className="boarding-search-bar">
          <span className="search-icon-symbol">🔍</span>
          <input
            type="text"
            placeholder={`Search for ${
              activeTab === "boarding" ? bus.source : bus.destination
            } stops...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* List of Points */}
        <div className="points-radio-list">
          {filteredPoints.length === 0 ? (
            <div style={{ padding: "30px", textAlign: "center", color: "#64748b" }}>
              No stops match "{searchQuery}" in {activeTab === "boarding" ? bus.source : bus.destination}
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
                  className={`point-radio-card ${isSelected ? "selected" : ""}`}
                  onClick={() => {
                    if (activeTab === "boarding") {
                      setSelectedBoarding(point.name);
                      setTimeout(() => setActiveTab("dropping"), 300);
                    } else {
                      setSelectedDropping(point.name);
                    }
                  }}
                >
                  <div className="radio-circle">
                    {isSelected && <span className="radio-fill"></span>}
                  </div>

                  <div className="point-info-text">
                    <h4>{point.name}</h4>
                    <p className="point-address-line">{point.address}</p>
                  </div>

                  <div className="point-time-tag">
                    <span className="time-value">{point.time || "Scheduled"}</span>
                    <span className="date-value">{point.date || "29 Nov"}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Floating Recline Notice Toast */}
      <div className="recline-toast-notice">
        <span>Last row seats may not recline</span>
      </div>

      {/* Bottom CTA Bar */}
      <div className="boarding-bottom-cta-bar">
        <div className="selected-point-preview">
          <div style={{ fontSize: "0.82rem" }}>
            <span>Boarding ({bus.source}): </span>
            <strong style={{ color: "#d84e55" }}>{selectedBoarding}</strong>
          </div>
          <div style={{ fontSize: "0.82rem" }}>
            <span>Dropping ({bus.destination}): </span>
            <strong style={{ color: "#16a34a" }}>{selectedDropping}</strong>
          </div>
        </div>

        <button
          type="button"
          className="btn-continue-seats-coral"
          onClick={handleContinue}
        >
          {activeTab === "boarding" ? `Next: Dropping Stops ➔` : `Confirm Stops & Select Seats ➔`}
        </button>
      </div>
    </div>
  );
}

export default BoardingPoints;
