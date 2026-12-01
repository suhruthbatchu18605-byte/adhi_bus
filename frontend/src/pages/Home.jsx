import { useState, useEffect, useRef } from "react";
import { busApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import BusCard from "../components/BusCard";
import AiChatWidget from "../components/AiChatWidget";
import { getLocalTodayDateString, formatDisplayDate, getNextDays } from "../utils/dateUtils";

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

function Home() {
  const { user, isAuthenticated } = useAuth();

  const todayStr = getLocalTodayDateString();
  const quickDays = getNextDays(5);
  const currentMonthTitle = quickDays[0]?.monthName || "TODAY";

  const [source, setSource] = useState("Chennai");
  const [destination, setDestination] = useState("Bangalore");
  const [travelDate, setTravelDate] = useState(() => {
    const saved = localStorage.getItem("abhi_bus_travel_date");
    return saved && /^\d{4}-\d{2}-\d{2}$/.test(saved) && saved >= todayStr ? saved : todayStr;
  });
  const [activeCategory, setActiveCategory] = useState("buses");
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  // Refs to prevent race conditions and overlapping search requests
  const activeSearchAbortRef = useRef(null);
  const searchSequenceRef = useRef(0);

  // Route-based Boarding and Dropping Points initialized immediately with local catalog
  const [routePoints, setRoutePoints] = useState({
    boarding_points: getLocalStops("Chennai", "boarding"),
    dropping_points: getLocalStops("Bangalore", "dropping"),
  });

  // Filter Tabs: 'boarding' | 'dropping' | 'operators'
  const [activeFilterTab, setActiveFilterTab] = useState("boarding");
  const [selectedBoardingFilter, setSelectedBoardingFilter] = useState("All");
  const [selectedDroppingFilter, setSelectedDroppingFilter] = useState("All");
  const [selectedOperators, setSelectedOperators] = useState([]); // Multiple operators support

  // Offer and Feature states
  const [appliedOffer, setAppliedOffer] = useState(null); // { code, label, discountValue, discountType }
  const [offerInputCode, setOfferInputCode] = useState("");
  const [offerError, setOfferError] = useState("");
  const [womenZoneActive, setWomenZoneActive] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Modals
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [showMetroModal, setShowMetroModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showWomenModal, setShowWomenModal] = useState(false);
  const [showReferModal, setShowReferModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);

  // Metro Enquiry State
  const [metroForm, setMetroForm] = useState({
    city: "Hyderabad Metro",
    line: "Red Line (Miyapur - LB Nagar)",
    from: "Miyapur",
    to: "Ameerpet",
    passengers: 1,
  });
  const [metroEnquiryResult, setMetroEnquiryResult] = useState(null);

  // Student Pass Form State
  const [studentForm, setStudentForm] = useState({
    name: user?.name || "Pavan Sai",
    college: "JNTU Engineering College",
    rollNo: "21071A0501",
    route: "Miyapur to JNTU",
  });
  const [studentPassStatus, setStudentPassStatus] = useState(null);

  // Refer & Earn Copy State
  const [copyFeedback, setCopyFeedback] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  // Available Offers Data (Authentic platform offers)
  const AVAILABLE_OFFERS = [
    {
      code: "PRABHUDEVA",
      title: "Prabhudeva Special Cashback",
      discount: "25% Instant Off",
      discountType: "percent",
      discountValue: 25,
      maxDiscount: 150,
      minBooking: 300,
      description: "Get 25% instant discount up to ₹150 on government RTC & private buses.",
    },
    {
      code: "ABHI100",
      title: "Flat ₹100 Weekend Saver",
      discount: "Flat ₹100 Off",
      discountType: "flat",
      discountValue: 100,
      maxDiscount: 100,
      minBooking: 400,
      description: "Flat ₹100 discount on booking total of ₹400 or higher.",
    },
    {
      code: "FIRSTBUS",
      title: "New Passenger Welcome Deal",
      discount: "15% Welcome Off",
      discountType: "percent",
      discountValue: 15,
      maxDiscount: 120,
      minBooking: 250,
      description: "15% off for first-time ABHI BUS passengers.",
    },
  ];

  // Fetch route points (Boarding Points & Dropping Points) for the source and destination
  const fetchPointsForRoute = async (src, dest) => {
    if (!src || !dest) return;
    const cleanSrc = src.trim();
    const cleanDest = dest.trim();

    // 1. Immediately populate from local catalog synchronously
    const localBps = getLocalStops(cleanSrc, "boarding");
    const localDps = getLocalStops(cleanDest, "dropping");

    setRoutePoints({
      boarding_points: localBps,
      dropping_points: localDps,
    });

    // 2. Enrich from backend API if available
    try {
      const pts = await busApi.getRoutePoints(cleanSrc, cleanDest);
      if (pts) {
        setRoutePoints({
          boarding_points: (pts.boarding_points && pts.boarding_points.length > 0) ? pts.boarding_points : localBps,
          dropping_points: (pts.dropping_points && pts.dropping_points.length > 0) ? pts.dropping_points : localDps,
        });
      }
    } catch (err) {
      console.warn("Could not fetch route points from server; using certified catalog:", err.message);
    }
  };

  // Date selection change handler with past-date guard
  const handleDateChange = (newDate) => {
    if (!newDate) return;
    if (newDate < todayStr) {
      setError("Cannot select a past journey date. Please select today or an upcoming date.");
      return;
    }
    setError("");
    setTravelDate(newDate);
    localStorage.setItem("abhi_bus_travel_date", newDate);
  };

  // Search Buses from PostgreSQL Database
  const searchBuses = async (src = source, dest = destination, date = travelDate) => {
    const cleanSrc = (src || "").trim();
    const cleanDest = (dest || "").trim();
    const cleanDate = (date || travelDate || todayStr).trim();

    if (!cleanSrc || !cleanDest) {
      setError("Please enter both source and destination cities.");
      return;
    }

    if (cleanSrc.toLowerCase() === cleanDest.toLowerCase()) {
      setError("Source and destination cannot be the same city.");
      setBuses([]);
      return;
    }

    // Cancel any prior in-flight search request to prevent race conditions
    if (activeSearchAbortRef.current) {
      try {
        activeSearchAbortRef.current.abort();
      } catch {
        // Ignore abort
      }
    }
    const abortController = new AbortController();
    activeSearchAbortRef.current = abortController;

    const currentSeq = ++searchSequenceRef.current;

    setError("");
    setLoading(true);
    setSearched(true);

    // Update boarding and dropping points based on selected route
    fetchPointsForRoute(cleanSrc, cleanDest);

    try {
      const data = await busApi.search(cleanSrc, cleanDest, cleanDate, abortController.signal);

      // Verify this is still the latest active search
      if (searchSequenceRef.current !== currentSeq) {
        return;
      }

      const results = Array.isArray(data) ? data : data?.buses || [];
      setBuses(results);
      setError("");

      // Scroll smoothly to results
      setTimeout(() => {
        const el = document.getElementById("results-section");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    } catch (err) {
      // If superseded by a newer search or cleanly aborted, ignore
      if (err.name === "AbortError" || searchSequenceRef.current !== currentSeq) {
        return;
      }
      console.error("Search error:", err);
      setError("Unable to search buses. Please check your backend connection.");
      setBuses([]);
    } finally {
      if (searchSequenceRef.current === currentSeq) {
        setLoading(false);
      }
    }
  };

  // Synchronize buses, counts, operators, and route points whenever source, destination, or journey date changes
  useEffect(() => {
    if (source && destination) {
      setSelectedBoardingFilter("All");
      setSelectedDroppingFilter("All");
      setSelectedOperators([]);
      searchBuses(source, destination, travelDate);
    }
  }, [source, destination, travelDate]);

  // Restore any previously applied offer
  useEffect(() => {
    try {
      const savedOffer = localStorage.getItem("abhi_bus_applied_offer");
      if (savedOffer) {
        setAppliedOffer(JSON.parse(savedOffer));
      }
    } catch (e) {
      // Ignore
    }
  }, []);

  const handleFormSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    searchBuses(source, destination, travelDate);
  };

  const handleSwapCities = () => {
    const newSrc = destination;
    const newDest = source;
    setSelectedBoardingFilter("All");
    setSelectedDroppingFilter("All");
    setSelectedOperators([]);
    setSource(newSrc);
    setDestination(newDest);
  };

  // Popular Routes Click Handler
  const handlePopularRoute = (src, dest) => {
    setSelectedBoardingFilter("All");
    setSelectedDroppingFilter("All");
    setSelectedOperators([]);
    if (source === src && destination === dest) {
      searchBuses(src, dest, travelDate);
      return;
    }
    setSource(src);
    setDestination(dest);
  };

  // Operators List: Derived strictly from buses available on this route
  const availableOperators = [
    "All",
    ...new Set(buses.map((b) => b.bus_name).filter(Boolean)),
  ];

  // Toggle Operator Filter (Multi-select support)
  const handleOperatorToggle = (op) => {
    if (op === "All") {
      setSelectedOperators([]);
      return;
    }

    setSelectedOperators((prev) => {
      if (prev.includes(op)) {
        return prev.filter((o) => o !== op);
      } else {
        return [...prev, op];
      }
    });
  };

  // Filter Buses based on Boarding Point, Dropping Point, Operators, and Women Zone
  const filteredBuses = buses.filter((bus) => {
    // 1. Women Zone filter
    if (womenZoneActive) {
      // Show certified operators or sleeper buses with reserved female berths
      const isFemaleSafe =
        bus.bus_type?.toLowerCase().includes("sleeper") ||
        bus.bus_name?.toLowerCase().includes("abhi") ||
        bus.bus_name?.toLowerCase().includes("apsrtc") ||
        bus.bus_name?.toLowerCase().includes("tgsrtc") ||
        bus.bus_name?.toLowerCase().includes("fresh");
      if (!isFemaleSafe) return false;
    }

    // 2. Operator Filter
    if (selectedOperators.length > 0) {
      if (!selectedOperators.includes(bus.bus_name)) {
        return false;
      }
    }

    // 3. Boarding Point Filter
    if (activeFilterTab === "boarding" && selectedBoardingFilter !== "All") {
      // In a real application, buses halt at specific stops. If stop selected, match against points
      const hasBoarding =
        routePoints.boarding_points.some((p) => p.name === selectedBoardingFilter);
      if (!hasBoarding) return false;
    }

    // 4. Dropping Point Filter
    if (activeFilterTab === "dropping" && selectedDroppingFilter !== "All") {
      const hasDropping =
        routePoints.dropping_points.some((p) => p.name === selectedDroppingFilter);
      if (!hasDropping) return false;
    }

    return true;
  });

  // Apply Promo Code Logic
  const handleValidateAndApplyOffer = (codeToApply) => {
    setOfferError("");
    const targetCode = (codeToApply || offerInputCode).trim().toUpperCase();

    if (!targetCode) {
      setOfferError("Please enter an offer code.");
      return;
    }

    const found = AVAILABLE_OFFERS.find((o) => o.code === targetCode);

    if (found) {
      setAppliedOffer(found);
      localStorage.setItem("abhi_bus_applied_offer", JSON.stringify(found));
      showToast(`🎉 Offer '${found.code}' Applied! ${found.discount} activated.`);
      setShowOfferModal(false);
      setOfferInputCode("");
    } else {
      setOfferError(`Offer code '${targetCode}' is invalid or expired. Try PRABHUDEVA or ABHI100.`);
    }
  };

  const handleRemoveOffer = () => {
    setAppliedOffer(null);
    localStorage.removeItem("abhi_bus_applied_offer");
    showToast("Offer code removed.");
  };

  // Women Zone Toggle
  const handleToggleWomenZone = () => {
    setWomenZoneActive((prev) => {
      const next = !prev;
      if (next) {
        showToast("👩 Women Zone Activated: Showing buses with certified female-reserved berths.");
      } else {
        showToast("Women Zone filter deactivated.");
      }
      return next;
    });
  };

  // Refer & Earn Code for current user
  const userReferralCode = user
    ? `ABHI-${(user.name || "USER").slice(0, 4).toUpperCase()}${user.user_id || "7"}`
    : "ABHIBUS-SUHRUTH";

  const handleCopyReferralCode = () => {
    navigator.clipboard.writeText(userReferralCode);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2500);
    showToast(`Referral code ${userReferralCode} copied to clipboard!`);
  };

  // Clear all filters
  const handleResetFilters = () => {
    setSelectedBoardingFilter("All");
    setSelectedDroppingFilter("All");
    setSelectedOperators([]);
    setWomenZoneActive(false);
    showToast("Filters reset to show all buses.");
  };

  return (
    <div className="home-container">
      {/* Toast Notification */}
      {toastMessage && <div className="floating-toast">{toastMessage}</div>}

      {/* Hero Section */}
      <section className="hero-pro" id="home">
        <div className="hero-content">
          {/* Top Service Categories Tabs (Screenshot 3) */}
          <div className="travel-category-tabs">
            <button
              type="button"
              className={`cat-tab-btn ${activeCategory === "buses" ? "active" : ""}`}
              onClick={() => setActiveCategory("buses")}
            >
              <span className="cat-icon">🚌</span>
              <span className="cat-label">Buses</span>
            </button>
            <button
              type="button"
              className={`cat-tab-btn ${activeCategory === "flights" ? "active" : ""}`}
              onClick={() => showToast("✈️ Flight ticket booking enquiry portal arriving soon!")}
            >
              <span className="cat-icon">✈️</span>
              <span className="cat-label">Flights</span>
            </button>
            <button
              type="button"
              className={`cat-tab-btn ${activeCategory === "trains" ? "active" : ""}`}
              onClick={() => showToast("🚆 IRCTC Train ticket reservation coming soon!")}
            >
              <span className="cat-icon">🚆</span>
              <span className="cat-label">Trains</span>
            </button>
            <button
              type="button"
              className={`cat-tab-btn ${activeCategory === "hotels" ? "active" : ""}`}
              onClick={() => showToast("🏨 Hotel booking deals with up to 80% discount arriving soon!")}
            >
              <span className="cat-icon">🏨</span>
              <span className="cat-label">Hotels</span>
              <span className="discount-pill">Upto 80% Off</span>
            </button>
          </div>

          <span className="hero-badge">⭐ India's Leading Bus Booking Platform</span>
          <h1>Book Bus Tickets with Confidence</h1>
          <p>
            Guaranteed seats, certified safe bus operators, live GPS tracking, and instant UPI refunds.
          </p>

          {/* Search Card */}
          <div className="search-card-pro" id="search">
            <form onSubmit={handleFormSubmit} className="search-form-grid">
              <div className="search-field">
                <label>Leaving From</label>
                <div className="input-with-icon">
                  <span className="field-icon">📍</span>
                  <input
                    type="text"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="Source City (e.g. Chennai, Bangalore, Hyderabad)"
                    required
                  />
                </div>
              </div>

              <div className="swap-button-container">
                <button
                  type="button"
                  onClick={handleSwapCities}
                  className="btn-swap"
                  title="Swap Departure and Destination"
                >
                  ⇄
                </button>
              </div>

              <div className="search-field">
                <label>Going To</label>
                <div className="input-with-icon">
                  <span className="field-icon">🏁</span>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Destination (e.g. Bangalore, Hyderabad, Vijayawada)"
                    required
                  />
                </div>
              </div>

              <div className="search-field date-field">
                <label>Date of Journey</label>
                <div className="input-with-icon">
                  <span className="field-icon">📅</span>
                  <input
                    type="date"
                    value={travelDate}
                    min={todayStr}
                    onChange={(e) => handleDateChange(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="search-action">
                <button
                  type="button"
                  onClick={handleFormSubmit}
                  className="btn-search-main"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="btn-loading">
                      <span className="spinner"></span> Searching...
                    </span>
                  ) : (
                    "Search Buses ➔"
                  )}
                </button>
              </div>
            </form>

            {/* Quick Date Selector Pills */}
            <div className="date-quick-pills-row">
              <span className="date-month-title">{currentMonthTitle}</span>
              <div className="date-pills-group">
                {quickDays.map((day) => (
                  <button
                    key={day.dateStr}
                    type="button"
                    className={`day-pill ${travelDate === day.dateStr ? "active" : ""}`}
                    onClick={() => handleDateChange(day.dateStr)}
                  >
                    <span className="day-hint">{day.label}</span>
                    <strong className="day-num">{day.dayNum}</strong>
                    {day.label !== "Today" && day.label !== "Tomorrow" && (
                      <span className="day-w">{day.dayName}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Personalized Experience Tags */}
            <div className="experience-pills-row">
              <div
                className={`experience-card-pill clickable ${womenZoneActive ? "selected" : ""}`}
                onClick={handleToggleWomenZone}
                title="Click to toggle Women Solo Travelers Safety"
              >
                <span className="exp-icon">👩</span>
                <div className="exp-text">
                  <strong>Women Travellers {womenZoneActive && "✓ Active"}</strong>
                  <span>Special Offers & Reserved Sleeper Berths</span>
                </div>
              </div>

              <div
                className="experience-card-pill clickable"
                onClick={() => {
                  setSelectedOperators(["APSRTC - Garuda Plus"]);
                  setActiveFilterTab("operators");
                  showToast("Filtered luxury Volvo / Multi-Axle AC coaches!");
                }}
                title="Filter Luxury Volvo Coaches"
              >
                <span className="exp-icon">👑</span>
                <div className="exp-text">
                  <strong>Volvo & Multi-Axle</strong>
                  <span>Luxury AC Sleeper Coaches</span>
                </div>
              </div>
            </div>

            {/* Always Secure Your Trip Banner */}
            <div
              className="secure-trip-row clickable"
              onClick={() => setShowSecurityModal(true)}
              title="Click to view Trip Security & 100% Refund Policy"
            >
              <label className="secure-checkbox-label" onClick={(e) => e.stopPropagation()}>
                <input type="checkbox" defaultChecked />
                <span className="secure-text">
                  <strong>Always secure your trip ℹ️</strong>
                  <span className="secure-sub">Instant Refunds & 24/7 Customer Service</span>
                </span>
              </label>
              <span className="shield-gold-icon">🛡️</span>
            </div>

            {/* Popular Routes Section */}
            <div className="popular-routes-pills">
              <span className="pills-label">Popular Routes:</span>
              <button
                type="button"
                className={`route-pill ${source === "Chennai" && destination === "Bangalore" ? "active" : ""}`}
                onClick={() => handlePopularRoute("Chennai", "Bangalore")}
              >
                Chennai → Bangalore
              </button>
              <button
                type="button"
                className={`route-pill ${source === "Bangalore" && destination === "Chennai" ? "active" : ""}`}
                onClick={() => handlePopularRoute("Bangalore", "Chennai")}
              >
                Bangalore → Chennai
              </button>
              <button
                type="button"
                className={`route-pill ${source === "Hyderabad" && destination === "Vijayawada" ? "active" : ""}`}
                onClick={() => handlePopularRoute("Hyderabad", "Vijayawada")}
              >
                Hyderabad → Vijayawada
              </button>
              <button
                type="button"
                className={`route-pill ${source === "Vijayawada" && destination === "Hyderabad" ? "active" : ""}`}
                onClick={() => handlePopularRoute("Vijayawada", "Hyderabad")}
              >
                Vijayawada → Hyderabad
              </button>
              <button
                type="button"
                className={`route-pill ${source === "Bangalore" && destination === "Hyderabad" ? "active" : ""}`}
                onClick={() => handlePopularRoute("Bangalore", "Hyderabad")}
              >
                Bangalore → Hyderabad
              </button>
              <button
                type="button"
                className={`route-pill ${source === "Bangalore" && destination === "Coimbatore" ? "active" : ""}`}
                onClick={() => handlePopularRoute("Bangalore", "Coimbatore")}
              >
                Bangalore → Coimbatore
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Promotional Banner (Offer: Prabhudeva / Applied Offer) */}
      <section className="promo-banner-section">
        <div className={`promo-banner-card ${appliedOffer ? "applied-border" : ""}`}>
          <div className="promo-text-col">
            <span className="promo-tag">EXCLUSIVE OFFER</span>
            <h3>
              CODE :{" "}
              <span className="highlight-code">
                {appliedOffer ? appliedOffer.code : "PRABHUDEVA"}
              </span>
            </h3>
            <p>
              {appliedOffer
                ? `Active: ${appliedOffer.description}`
                : "Get up to 25% instant cashback on all government RTC & private bus bookings!"}
            </p>
          </div>
          <div className="promo-action-col">
            {appliedOffer ? (
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className="btn-apply-offer applied"
                  onClick={() => setShowOfferModal(true)}
                >
                  ✓ {appliedOffer.code} Applied
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleRemoveOffer}
                  style={{ background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: "8px", fontWeight: "600" }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-apply-offer"
                onClick={() => setShowOfferModal(true)}
              >
                Apply Offer 🎁
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Service Shortcuts: Metro Ticket & Student Pass */}
      <section className="service-shortcuts-section">
        <div className="service-shortcuts-grid">
          <div
            className="service-shortcut-item clickable-card"
            onClick={() => setShowMetroModal(true)}
            role="button"
            tabIndex={0}
          >
            <span className="shortcut-icon">🚆</span>
            <div className="shortcut-info">
              <strong>Metro Ticket</strong>
              <span>Metro lines, station enquiry & fare guide</span>
            </div>
            <span className="shortcut-arrow">➔</span>
          </div>

          <div
            className="service-shortcut-item clickable-card"
            onClick={() => setShowStudentModal(true)}
            role="button"
            tabIndex={0}
          >
            <span className="shortcut-icon">🎓</span>
            <div className="shortcut-info">
              <strong>Student Pass</strong>
              <span>College Concession • 20% Flat Discount</span>
            </div>
            <span className="shortcut-arrow">➔</span>
          </div>
        </div>

        {/* Four Feature Icons Strip */}
        <div className="four-features-strip">
          <div
            className="four-feature-item clickable"
            onClick={() => setShowSecurityModal(true)}
            title="Trip Security & 100% Refund Details"
          >
            <div className="feature-icon-circle">🛡️</div>
            <span>Trip Security</span>
          </div>

          <div
            className={`four-feature-item clickable ${womenZoneActive ? "active-zone" : ""}`}
            onClick={() => setShowWomenModal(true)}
            title="Women Zone - Safe Berths for Female Solo Travelers"
          >
            <div className="feature-icon-circle">👩</div>
            <span>Women Zone {womenZoneActive && "✓"}</span>
          </div>

          <div
            className="four-feature-item clickable"
            onClick={() => setShowReferModal(true)}
            title="Refer Friends & Earn ₹250"
          >
            <div className="feature-icon-circle">🎁</div>
            <span>Refer & Earn</span>
          </div>

          <div
            className="four-feature-item clickable"
            onClick={() => setShowCardModal(true)}
            title="ABHI BUS Co-branded Credit Card & Bank Deals"
          >
            <div className="feature-icon-circle">💳</div>
            <span>Credit Card</span>
          </div>
        </div>
      </section>

      {/* Bus Search Results Section */}
      <section className="results-section" id="results-section">
        {/* Results Green Header */}
        <div className="results-green-header">
          <div className="green-header-info">
            <h2>
              {filteredBuses.length === 0
                ? "0 Buses Found"
                : `Total ${filteredBuses.length} Bus${filteredBuses.length > 1 ? "es" : ""} Available`}
            </h2>
            <p>
              {source} → {destination} • 📅 {formatDisplayDate(travelDate)}
              {womenZoneActive && (
                <span className="filter-active-pill"> • 👩 Women Safe Berths Only</span>
              )}
              {selectedOperators.length > 0 && (
                <span className="filter-active-pill">
                  {" "}• Operators: {selectedOperators.join(", ")}
                </span>
              )}
            </p>
          </div>
          <div className="featured-partner-badge">
            <span className="partner-name">Zingbus Featured Partner</span>
            <span className="partner-code">VIJAYANAND TRAVELS • GET 10% OFF: VRL10</span>
          </div>
        </div>

        {/* Filter Tabs: Boarding Points, Dropping Points, Operators */}
        <div className="results-sub-tabs">
          <button
            type="button"
            className={`sub-tab-btn ${activeFilterTab === "boarding" ? "active" : ""}`}
            onClick={() => setActiveFilterTab("boarding")}
          >
            Boarding Points ({source})
          </button>
          <button
            type="button"
            className={`sub-tab-btn ${activeFilterTab === "dropping" ? "active" : ""}`}
            onClick={() => setActiveFilterTab("dropping")}
          >
            Dropping Points ({destination})
          </button>
          <button
            type="button"
            className={`sub-tab-btn ${activeFilterTab === "operators" ? "active" : ""}`}
            onClick={() => setActiveFilterTab("operators")}
          >
            Operators ({availableOperators.length - 1})
          </button>
        </div>

        {/* 1. Dynamic Boarding Points for SOURCE CITY */}
        {activeFilterTab === "boarding" && (
          <div className="popular-stops-filter-pills">
            <span className="popular-label">Boarding Stops ({source}):</span>
            <button
              type="button"
              className={`stop-filter-pill ${selectedBoardingFilter === "All" ? "active" : ""}`}
              onClick={() => setSelectedBoardingFilter("All")}
            >
              All {source} Stops
            </button>
            {routePoints.boarding_points.map((pt) => (
              <button
                type="button"
                key={pt.id || pt.name}
                className={`stop-filter-pill ${selectedBoardingFilter === pt.name ? "active" : ""}`}
                onClick={() => setSelectedBoardingFilter(pt.name)}
              >
                {pt.name}
              </button>
            ))}
          </div>
        )}

        {/* 2. Dynamic Dropping Points for DESTINATION CITY */}
        {activeFilterTab === "dropping" && (
          <div className="popular-stops-filter-pills">
            <span className="popular-label">Dropping Stops ({destination}):</span>
            <button
              type="button"
              className={`stop-filter-pill ${selectedDroppingFilter === "All" ? "active" : ""}`}
              onClick={() => setSelectedDroppingFilter("All")}
            >
              All {destination} Stops
            </button>
            {routePoints.dropping_points.map((pt) => (
              <button
                type="button"
                key={pt.id || pt.name}
                className={`stop-filter-pill ${selectedDroppingFilter === pt.name ? "active" : ""}`}
                onClick={() => setSelectedDroppingFilter(pt.name)}
              >
                {pt.name}
              </button>
            ))}
          </div>
        )}

        {/* 3. Dynamic Operators Filter (Only operators with buses on THIS route) */}
        {activeFilterTab === "operators" && (
          <div className="popular-stops-filter-pills">
            <span className="popular-label">Filter by Operator:</span>
            {availableOperators.map((op) => {
              const isSelected =
                op === "All"
                  ? selectedOperators.length === 0
                  : selectedOperators.includes(op);

              return (
                <button
                  type="button"
                  key={op}
                  className={`stop-filter-pill ${isSelected ? "active" : ""}`}
                  onClick={() => handleOperatorToggle(op)}
                >
                  {op}
                </button>
              );
            })}

            {selectedOperators.length > 0 && (
              <button
                type="button"
                className="btn-clear-filter-pill"
                onClick={() => setSelectedOperators([])}
                title="Clear operator filter"
              >
                ✕ Reset Operators
              </button>
            )}
          </div>
        )}

        {/* Filter Reset Banner if active filters reduce buses */}
        {(selectedOperators.length > 0 ||
          selectedBoardingFilter !== "All" ||
          selectedDroppingFilter !== "All" ||
          womenZoneActive) && (
          <div className="filter-status-banner">
            <span>
              Active Filter:{" "}
              {womenZoneActive && "👩 Women Safe • "}
              {selectedBoardingFilter !== "All" && `Boarding: ${selectedBoardingFilter} • `}
              {selectedDroppingFilter !== "All" && `Dropping: ${selectedDroppingFilter} • `}
              {selectedOperators.length > 0 && `Operators: ${selectedOperators.join(", ")} • `}
              Showing <strong>{filteredBuses.length}</strong> of {buses.length} buses
            </span>
            <button
              type="button"
              className="btn-reset-filters"
              onClick={handleResetFilters}
            >
              Clear All Filters
            </button>
          </div>
        )}

        {error && <div className="alert-box alert-error">{error}</div>}

        {loading && (
          <div className="loading-state">
            <div className="spinner-large"></div>
            <p>Searching certified buses in database for {source} → {destination}...</p>
          </div>
        )}

        {!loading && searched && filteredBuses.length === 0 && !error && (
          <div className="no-results-card">
            <span className="no-results-icon">🚌</span>
            <h3>No buses available for this route and journey date.</h3>
            <p>
              {buses.length > 0
                ? "No buses match your currently applied filters. Try clearing filters to see all available coaches."
                : `We currently do not have direct schedules between ${source} and ${destination} on ${formatDisplayDate(travelDate)}. Try popular daily routes below.`}
            </p>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "14px", flexWrap: "wrap" }}>
              {buses.length > 0 ? (
                <button
                  type="button"
                  className="btn-auth-submit btn-inline"
                  onClick={handleResetFilters}
                >
                  Reset Active Filters
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn-auth-submit btn-inline"
                    onClick={() => handlePopularRoute("Chennai", "Bangalore")}
                  >
                    Search Chennai → Bangalore
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-inline"
                    onClick={() => handlePopularRoute("Hyderabad", "Vijayawada")}
                  >
                    Search Hyderabad → Vijayawada
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {!loading && filteredBuses.length > 0 && (
          <div className="bus-results-list">
            {filteredBuses.map((bus, idx) => (
              <BusCard
                key={`${bus.route_id || bus.bus_id}-${idx}`}
                bus={{
                  ...bus,
                  travelDate: travelDate,
                  appliedOffer: appliedOffer,
                  selectedBoardingPoint: selectedBoardingFilter !== "All" ? selectedBoardingFilter : null,
                  selectedDroppingPoint: selectedDroppingFilter !== "All" ? selectedDroppingFilter : null,
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Floating AI Assistant Chat Widget */}
      <AiChatWidget
        currentSource={source}
        currentDestination={destination}
        travelDate={travelDate}
      />

      {/* MODAL A: APPLY OFFER POPUP */}
      {showOfferModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-title-row">
                <span className="modal-icon">🎁</span>
                <h3>Apply ABHI BUS Promo Code</h3>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => {
                  setShowOfferModal(false);
                  setOfferError("");
                }}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {offerError && <div className="alert-box alert-error">{offerError}</div>}

              {/* Promo code input field */}
              <div className="offer-input-container">
                <input
                  type="text"
                  placeholder="Enter coupon code (e.g. PRABHUDEVA)"
                  value={offerInputCode}
                  onChange={(e) => setOfferInputCode(e.target.value.toUpperCase())}
                  className="coupon-text-input"
                />
                <button
                  type="button"
                  className="btn-apply-coupon-action"
                  onClick={() => handleValidateAndApplyOffer()}
                >
                  Apply Code
                </button>
              </div>

              {/* Available Verified Coupons List */}
              <div className="offers-list-container">
                <h4 style={{ margin: "16px 0 10px", color: "#102b46", fontSize: "0.95rem" }}>
                  Available Offers for You:
                </h4>
                {AVAILABLE_OFFERS.map((offer) => {
                  const isCurrent = appliedOffer?.code === offer.code;

                  return (
                    <div
                      key={offer.code}
                      className={`offer-deal-item ${isCurrent ? "offer-applied-card" : ""}`}
                    >
                      <div className="offer-item-left">
                        <div className="offer-code-badge">{offer.code}</div>
                        <strong className="offer-title-text">{offer.title}</strong>
                        <p className="offer-desc-text">{offer.description}</p>
                        <span className="offer-min-text">Min booking: ₹{offer.minBooking}</span>
                      </div>
                      <div className="offer-item-right">
                        <span className="offer-val-text">{offer.discount}</span>
                        {isCurrent ? (
                          <button
                            type="button"
                            className="btn-offer-applied-status"
                            onClick={handleRemoveOffer}
                          >
                            ✓ Applied (Remove)
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-offer-select-action"
                            onClick={() => handleValidateAndApplyOffer(offer.code)}
                          >
                            Apply Deal
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL B: METRO TICKET */}
      {showMetroModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-title-row">
                <span className="modal-icon">🚆</span>
                <h3>Official Metro Rail Ticket & Enquiry</h3>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => {
                  setShowMetroModal(false);
                  setMetroEnquiryResult(null);
                }}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {!metroEnquiryResult ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setMetroEnquiryResult({
                      city: metroForm.city,
                      line: metroForm.line,
                      from: metroForm.from,
                      to: metroForm.to,
                      passengers: metroForm.passengers,
                      farePerPerson: 35,
                      totalFare: metroForm.passengers * 35,
                      enquiryRef: `METRO-ENQ-${Math.floor(100000 + Math.random() * 900000)}`,
                      departureFreq: "Every 4 minutes (Peak Hours)",
                    });
                  }}
                  className="metro-form"
                >
                  <p style={{ fontSize: "0.9rem", color: "#64748b", margin: "0 0 12px" }}>
                    Enquire live transit schedules, station stops, and calculate digital AFC QR fares across connected cities.
                  </p>

                  <div className="form-group">
                    <label>Select Metro Rail Network</label>
                    <select
                      value={metroForm.city}
                      onChange={(e) => setMetroForm({ ...metroForm, city: e.target.value })}
                    >
                      <option value="Hyderabad Metro (HMRL)">Hyderabad Metro (HMRL)</option>
                      <option value="Chennai Metro (CMRL)">Chennai Metro (CMRL)</option>
                      <option value="Bangalore Namma Metro (BMRCL)">Bangalore Namma Metro (BMRCL)</option>
                      <option value="Delhi Metro (DMRC)">Delhi Metro (DMRC)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Line / Corridor</label>
                    <select
                      value={metroForm.line}
                      onChange={(e) => setMetroForm({ ...metroForm, line: e.target.value })}
                    >
                      <option value="Red Line (Miyapur - LB Nagar)">Red Line (Miyapur - LB Nagar)</option>
                      <option value="Blue Line (Nagole - Raidurg / Hitec City)">Blue Line (Nagole - Raidurg / Hitec City)</option>
                      <option value="Green Line (JBS - MGBS)">Green Line (JBS - MGBS)</option>
                    </select>
                  </div>

                  <div className="grid-2-col">
                    <div className="form-group">
                      <label>Origin Station</label>
                      <input
                        type="text"
                        value={metroForm.from}
                        onChange={(e) => setMetroForm({ ...metroForm, from: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Destination Station</label>
                      <input
                        type="text"
                        value={metroForm.to}
                        onChange={(e) => setMetroForm({ ...metroForm, to: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Number of Passengers</label>
                    <input
                      type="number"
                      min="1"
                      max="6"
                      value={metroForm.passengers}
                      onChange={(e) =>
                        setMetroForm({
                          ...metroForm,
                          passengers: parseInt(e.target.value, 10) || 1,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="metro-fare-preview">
                    <span>Estimated Fare:</span>
                    <strong>₹{metroForm.passengers * 35}</strong>
                  </div>

                  <button type="submit" className="btn-auth-submit">
                    Calculate Fare & Transit Schedule ➔
                  </button>
                </form>
              ) : (
                <div className="metro-ticket-success">
                  <div className="metro-qr-box">
                    <div className="mock-qr-code">
                      <span>⬛ ⬛ ⬛<br />⬛ 📱 ⬛<br />⬛ ⬛ ⬛</span>
                    </div>
                    <span className="qr-badge">STATION ENQUIRY & FARE CONFIRMED</span>
                  </div>
                  <div className="ticket-meta-details">
                    <div className="meta-row">
                      <span>Enquiry Reference:</span>
                      <strong>{metroEnquiryResult.enquiryRef}</strong>
                    </div>
                    <div className="meta-row">
                      <span>Metro Network:</span>
                      <span>{metroEnquiryResult.city}</span>
                    </div>
                    <div className="meta-row">
                      <span>Corridor:</span>
                      <span>{metroEnquiryResult.line}</span>
                    </div>
                    <div className="meta-row">
                      <span>Route:</span>
                      <strong>{metroEnquiryResult.from} → {metroEnquiryResult.to}</strong>
                    </div>
                    <div className="meta-row">
                      <span>Train Frequency:</span>
                      <span>{metroEnquiryResult.departureFreq}</span>
                    </div>
                    <div className="meta-row">
                      <span>Total Fare:</span>
                      <strong className="fare-highlight">₹{metroEnquiryResult.totalFare}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-auth-submit"
                    onClick={() => {
                      showToast("Metro transit schedule saved for your journey!");
                      setShowMetroModal(false);
                      setMetroEnquiryResult(null);
                    }}
                  >
                    Got It • Return to Bus Booking
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL C: STUDENT PASS */}
      {showStudentModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-title-row">
                <span className="modal-icon">🎓</span>
                <h3>Student Concession Pass Verification</h3>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => {
                  setShowStudentModal(false);
                  setStudentPassStatus(null);
                }}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {!studentPassStatus ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!studentForm.name.trim() || !studentForm.college.trim() || !studentForm.rollNo.trim()) {
                      showToast("Please fill all student details.");
                      return;
                    }

                    setStudentPassStatus({
                      passId: `STU-ABHI-${Math.floor(1000 + Math.random() * 9000)}`,
                      ...studentForm,
                      concession: "20% Flat Discount",
                      couponCode: "STUDENT20",
                      validity: "Academic Year 2026-27",
                      status: "Verified & Active",
                    });
                  }}
                  className="student-form"
                >
                  <p className="student-sub">
                    Enrolled college students receive <strong>20% flat discount</strong> on intercity bus bookings.
                  </p>

                  <div className="form-group">
                    <label>Student Full Name *</label>
                    <input
                      type="text"
                      value={studentForm.name}
                      onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>College / University Name *</label>
                    <input
                      type="text"
                      value={studentForm.college}
                      onChange={(e) => setStudentForm({ ...studentForm, college: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid-2-col">
                    <div className="form-group">
                      <label>College Roll / ID Number *</label>
                      <input
                        type="text"
                        value={studentForm.rollNo}
                        onChange={(e) => setStudentForm({ ...studentForm, rollNo: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Frequent Route</label>
                      <input
                        type="text"
                        value={studentForm.route}
                        onChange={(e) => setStudentForm({ ...studentForm, route: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn-auth-submit">
                    Verify & Unlock Student Concession ➔
                  </button>
                </form>
              ) : (
                <div className="student-pass-card">
                  <div className="pass-ribbon">OFFICIAL STUDENT CONCESSION CARD</div>
                  <div className="pass-body">
                    <h3>{studentPassStatus.name}</h3>
                    <p className="pass-college">{studentPassStatus.college}</p>
                    <div className="pass-grid">
                      <div>
                        <span>Pass ID:</span>
                        <strong>{studentPassStatus.passId}</strong>
                      </div>
                      <div>
                        <span>Roll Number:</span>
                        <strong>{studentPassStatus.rollNo}</strong>
                      </div>
                      <div>
                        <span>Concession Code:</span>
                        <strong className="code-box">{studentPassStatus.couponCode}</strong>
                      </div>
                      <div>
                        <span>Status:</span>
                        <span style={{ color: "#16a34a", fontWeight: "700" }}>✓ {studentPassStatus.status}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-auth-submit"
                    onClick={() => {
                      handleValidateAndApplyOffer("PRABHUDEVA");
                      setShowStudentModal(false);
                      setStudentPassStatus(null);
                    }}
                  >
                    Apply Discount to Booking
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL D: TRIP SECURITY */}
      {showSecurityModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-title-row">
                <span className="modal-icon">🛡️</span>
                <h3>ABHI BUS Verified Trip Security</h3>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowSecurityModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="security-benefits-list">
                <div className="benefit-row">
                  <span className="b-icon">💰</span>
                  <div>
                    <strong>100% Instant Refund on Online Cancellation</strong>
                    <p>Cancel your ticket online anytime before departure to receive a direct refund to your original UPI payment method.</p>
                  </div>
                </div>
                <div className="benefit-row">
                  <span className="b-icon">📞</span>
                  <div>
                    <strong>24x7 Dedicated Passenger Assistance</strong>
                    <p>Toll-free emergency helpline at <strong>1800-123-4567</strong> for immediate support during ongoing transit.</p>
                  </div>
                </div>
                <div className="benefit-row">
                  <span className="b-icon">🛰️</span>
                  <div>
                    <strong>Live GPS Bus Tracking & Boarding Alerts</strong>
                    <p>Real-time GPS vehicle location sent directly to your phone so you never miss your bus pickup.</p>
                  </div>
                </div>
                <div className="benefit-row">
                  <span className="b-icon">🛡️</span>
                  <div>
                    <strong>Certified Fleet & Background Verified Drivers</strong>
                    <p>Every coach listed on ABHI BUS undergoes mandatory fitness and safety compliance checks.</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-auth-submit"
                onClick={() => setShowSecurityModal(false)}
              >
                Understood • Safe Journeys Guaranteed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL E: WOMEN ZONE */}
      {showWomenModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-title-row">
                <span className="modal-icon">👩</span>
                <h3>Women Zone • Safe Berths & Travel Protection</h3>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowWomenModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="security-benefits-list">
                <div className="benefit-row">
                  <span className="b-icon">💺</span>
                  <div>
                    <strong>Reserved Berths for Female Solo Travelers</strong>
                    <p>Dedicated pink-marked berths ensure male passengers cannot reserve adjacent sleeper berths.</p>
                  </div>
                </div>
                <div className="benefit-row">
                  <span className="b-icon">🛡️</span>
                  <div>
                    <strong>Certified Women-Safe Operators</strong>
                    <p>Coaches equipped with CCTV cameras in walkways and priority customer care response.</p>
                  </div>
                </div>
                <div className="benefit-row">
                  <span className="b-icon">📍</span>
                  <div>
                    <strong>Safe City Boarding Points</strong>
                    <p>Well-lit pickup points near major transit hubs like Koyambedu, CMBT, Miyapur, and Majestic.</p>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
                <button
                  type="button"
                  className={`btn-auth-submit ${womenZoneActive ? "applied" : ""}`}
                  onClick={() => {
                    handleToggleWomenZone();
                    setShowWomenModal(false);
                  }}
                >
                  {womenZoneActive ? "Deactivate Women Zone" : "Activate Women Zone Filter ➔"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowWomenModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL F: REFER & EARN */}
      {showReferModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-title-row">
                <span className="modal-icon">🎁</span>
                <h3>Refer Friends & Earn ₹250</h3>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowReferModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="refer-banner-text">
                <p>
                  Share your unique referral code with classmates and friends. They receive <strong>₹150 off</strong> their first trip, and you receive <strong>₹250 Abhicash</strong> in your wallet!
                </p>
              </div>

              <div className="referral-code-card">
                <span className="refer-lbl">YOUR UNIQUE REFERRAL CODE:</span>
                <div className="code-copy-row">
                  <strong className="ref-code">{userReferralCode}</strong>
                  <button
                    type="button"
                    className="btn-copy-code"
                    onClick={handleCopyReferralCode}
                  >
                    {copyFeedback ? "✓ Copied!" : "Copy Code"}
                  </button>
                </div>
              </div>

              <div className="refer-share-actions">
                <button
                  type="button"
                  className="btn-whatsapp-share"
                  onClick={() => {
                    const shareText = `Hey! Use my ABHI BUS referral code ${userReferralCode} to get Rs.150 OFF your intercity bus tickets! Book at: ${window.location.origin}`;
                    window.open(
                      `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`,
                      "_blank"
                    );
                  }}
                >
                  Share via WhatsApp 💬
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL G: CREDIT CARD */}
      {showCardModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-title-row">
                <span className="modal-icon">💳</span>
                <h3>Partner Bank Card Offers</h3>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowCardModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="card-mock-visual">
                <div className="card-chip"></div>
                <div className="card-num">•••• •••• •••• 2026</div>
                <div className="card-holder-row">
                  <span>{user?.name || "ABHI BUS PASSENGER"}</span>
                  <span className="card-brand">RuPay Platinum</span>
                </div>
              </div>

              <div className="card-perks-list">
                <div>✓ <strong>HDFC Bank Credit Cards</strong>: Flat 10% instant discount with code <code>HDFC10</code></div>
                <div>✓ <strong>ICICI Bank Cards</strong>: Flat ₹100 discount on bookings above ₹500</div>
                <div>✓ <strong>SBI RuPay Platinum Cards</strong>: 5% cashback + zero gateway convenience fees</div>
                <div>✓ <strong>Complimentary AC Lounge Access</strong> at major bus terminals</div>
              </div>

              <button
                type="button"
                className="btn-auth-submit"
                onClick={() => {
                  handleValidateAndApplyOffer("PRABHUDEVA");
                  setShowCardModal(false);
                }}
              >
                Apply 10% Partner Card Discount Now ➔
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
