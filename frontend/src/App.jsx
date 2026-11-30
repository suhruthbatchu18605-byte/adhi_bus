import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SeatSelection from "./pages/SeatSelection";
import BoardingPoints from "./pages/BoardingPoints";
import PassengerDetails from "./pages/PassengerDetails";
import BookingConfirmation from "./pages/BookingConfirmation";
import MyBookings from "./pages/MyBookings";
import Settings from "./pages/Settings";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="abhibus-app-wrapper">
          <Navbar />
          <main className="abhibus-main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/select-seats/:routeId" element={<SeatSelection />} />
              <Route path="/boarding-points" element={<BoardingPoints />} />
              <Route path="/passenger-details" element={<PassengerDetails />} />
              <Route path="/booking-confirmation" element={<BookingConfirmation />} />
              <Route path="/my-bookings" element={<MyBookings />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
