// API service helper for ABHI BUS backend communication
const getApiBaseUrl = () => {
  if (typeof window !== "undefined" && window.location && window.location.hostname) {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  }
  return "http://localhost:5000";
};
const API_BASE_URL = getApiBaseUrl();

/**
 * Universal fetch wrapper that handles JSON formatting,
 * JWT token attachment, and unified error handling.
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem("abhi_bus_token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    cache: "no-store",
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem("abhi_bus_token");
        localStorage.removeItem("abhi_bus_user");
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("abhibus:auth_expired"));
        }
      }
      const errorMessage =
        (data && data.message) ||
        `Request failed with status ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
    console.error(`API Error [${endpoint}]:`, error.message);
    throw error;
  }
}

// Authentication & User APIs
export const authApi = {
  login: (credentials) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  googleLogin: (userData) =>
    request("/api/auth/google", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  register: (userData) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  getProfile: () => request("/api/user/profile"),

  updateProfile: (profileData) =>
    request("/api/user/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    }),

  changePassword: (passwordData) =>
    request("/api/user/change-password", {
      method: "POST",
      body: JSON.stringify(passwordData),
    }),
};

// Bus and Route APIs
export const busApi = {
  search: (source, destination, date, signal) =>
    request(
      `/api/buses/search?source=${encodeURIComponent(
        source
      )}&destination=${encodeURIComponent(destination)}${
        date ? `&date=${encodeURIComponent(date)}` : ""
      }`,
      signal ? { signal } : {}
    ),

  getAllBuses: () => request("/buses"),

  getAllRoutes: () => request("/routes"),

  getBookedSeats: (routeId, date) =>
    request(
      `/routes/${routeId}/seats${
        date ? `?date=${encodeURIComponent(date)}` : ""
      }`
    ),

  getRoutePoints: (source, destination) =>
    request(
      `/api/routes/points?source=${encodeURIComponent(
        source
      )}&destination=${encodeURIComponent(destination)}`
    ),
};

// Booking APIs
export const bookingApi = {
  create: (routeId, seatNumbers, journeyDate) =>
    request("/bookings", {
      method: "POST",
      body: JSON.stringify({
        route_id: Number(routeId),
        seat_numbers: seatNumbers,
        journey_date: journeyDate,
      }),
    }),

  getMyBookings: () => request("/my-bookings"),

  cancel: (bookingId) =>
    request(`/bookings/${bookingId}/cancel`, {
      method: "PATCH",
    }),
};

// Real Payment Verification API
export const paymentApi = {
  verifyUpi: (paymentData) =>
    request("/api/payments/verify", {
      method: "POST",
      body: JSON.stringify(paymentData),
    }),
};

// AI Customer Support Assistant API
export const aiApi = {
  chat: (payload) =>
    request("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export default {
  authApi,
  busApi,
  bookingApi,
  paymentApi,
  aiApi,
};
