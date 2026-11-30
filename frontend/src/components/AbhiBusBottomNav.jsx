import { useNavigate, useLocation } from "react-router-dom";

function AbhiBusBottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentPath = location.pathname;

  const navItems = [
    {
      id: "home",
      label: "Home",
      path: "/",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="22" height="22" fill={active ? "#d84e55" : "none"} stroke={active ? "#d84e55" : "#686b78"} strokeWidth="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      id: "abhicash",
      label: "Abhicash",
      path: "/abhicash",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="22" height="22" fill={active ? "#d84e55" : "none"} stroke={active ? "#d84e55" : "#686b78"} strokeWidth="2">
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2" />
          <path d="M6 12h.01M18 12h.01" />
        </svg>
      ),
    },
    {
      id: "bookings",
      label: "Bookings",
      path: "/my-bookings",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="22" height="22" fill={active ? "#d84e55" : "none"} stroke={active ? "#d84e55" : "#686b78"} strokeWidth="2">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
    },
    {
      id: "help",
      label: "Help",
      path: "/help",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="22" height="22" fill={active ? "#d84e55" : "none"} stroke={active ? "#d84e55" : "#686b78"} strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      id: "account",
      label: "Account",
      path: "/account",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="22" height="22" fill={active ? "#d84e55" : "none"} stroke={active ? "#d84e55" : "#686b78"} strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
  ];

  return (
    <nav className="abhibus-bottom-nav">
      <div className="bottom-nav-inner">
        {navItems.map((item) => {
          const isActive =
            item.path === "/"
              ? currentPath === "/"
              : currentPath.startsWith(item.path);

          return (
            <button
              key={item.id}
              type="button"
              className={`nav-tab-btn ${isActive ? "active" : ""}`}
              onClick={() => navigate(item.path)}
            >
              <div className="tab-icon-wrapper">{item.icon(isActive)}</div>
              <span className="tab-label">{item.label}</span>
              {isActive && <span className="active-dot"></span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default AbhiBusBottomNav;
