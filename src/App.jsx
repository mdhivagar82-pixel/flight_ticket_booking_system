import React, { useState, useEffect } from "react";
import AuthScreen from "./components/AuthScreen";
import FlightSearch from "./components/FlightSearch";
import FlightList from "./components/FlightList";
import BookingForm from "./components/BookingForm";
import SeatSelector from "./components/SeatSelector";
import BoardingPass from "./components/BoardingPass";
import MyBookings from "./components/MyBookings";
import { generateFlights } from "./data/mockFlights";
import { Plane, Compass, Heart, Shield } from "lucide-react";
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import "./App.css";

export default function App() {
  const [step, setStep] = useState("auth"); // auth, search, flights, booking, seats, boarding
  const [user, setUser] = useState(null);
  const [searchCriteria, setSearchCriteria] = useState(null);
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [cabinClass, setCabinClass] = useState("economy");
  const [passengerData, setPassengerData] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);

  // Subscribe to auth state updates
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          name: firebaseUser.displayName || "Capt. Alexander",
          email: firebaseUser.email,
          uid: firebaseUser.uid
        });
        // If current step is auth, go to search
        setStep((prev) => (prev === "auth" ? "search" : prev));
      } else {
        setUser(null);
        setStep("auth");
      }
    });
    return () => unsubscribe();
  }, []);

  // Handles starting flight search
  const handleSearch = (criteria) => {
    setSearchCriteria(criteria);
    setCabinClass(criteria.initialClass);
    const results = generateFlights(criteria.from, criteria.to, criteria.date);
    setFlights(results);
    setStep("flights");
  };

  // Handles choosing flight and cabin class
  const handleSelectFlight = (flight, chosenClass) => {
    setSelectedFlight(flight);
    setCabinClass(chosenClass);
    setStep("booking");
  };

  // Handles passenger details submission
  const handleBookingSubmit = (data) => {
    setPassengerData(data);
    setStep("seats");
  };

  // Handles seat selection completion
  const handleSeatsConfirm = (seats) => {
    setSelectedSeats(seats);
    setStep("boarding");
  };

  // Resets the state for a new booking
  const handleReset = () => {
    setStep(user ? "search" : "auth");
    setSearchCriteria(null);
    setFlights([]);
    setSelectedFlight(null);
    setCabinClass("economy");
    setPassengerData(null);
    setSelectedSeats([]);
  };

  // Handle logging out
  const handleLogout = async () => {
    try {
      await signOut(auth);
      handleReset();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Get active step index for progress tracker
  const getStepIndex = () => {
    switch (step) {
      case "auth": return 0;
      case "search": return 1;
      case "flights": return 2;
      case "booking": return 3;
      case "seats": return 4;
      case "boarding": return 5;
      default: return 1;
    }
  };

  const activeIdx = getStepIndex();

  return (
    <div className="app-container">
      {/* Premium Navbar */}
      <header className="app-header">
        <div className="logo-container" onClick={handleReset} style={{ cursor: 'pointer' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-cyan) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px var(--primary-glow)'
          }}>
            <Plane size={20} style={{ color: 'white', transform: 'rotate(45deg)' }} />
          </div>
          <span className="logo-text">
            AeroReserve<span className="logo-dot"></span>
          </span>
        </div>

        <nav className="app-nav" style={{ display: 'flex', gap: '24px', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', alignItems: 'center' }}>
          <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }} className="nav-item-hover">
            <Compass size={14} /> Explore
          </span>
          <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }} className="nav-item-hover">
            <Heart size={14} /> Favorites
          </span>
          <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }} className="nav-item-hover">
            <Shield size={14} /> Support
          </span>
          {user && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              borderLeft: '1px solid var(--glass-border)',
              paddingLeft: '20px',
              marginLeft: '4px'
            }}>
              <button
                onClick={() => setStep("my-bookings")}
                className="btn btn-secondary"
                style={{
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  border: step === 'my-bookings' ? '1px solid var(--primary-light)' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: step === 'my-bookings' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.02)'
                }}
              >
                My Bookings
              </button>
              <span style={{ fontSize: '0.8rem', color: 'var(--accent-gold)', fontWeight: 600 }}>
                ✈ {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px', cursor: 'pointer' }}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </header>

      {/* Modern Multi-step Tracker */}
      {step !== "auth" && step !== "my-bookings" && (
        <div className="step-indicator">
          <div className={`step-node ${activeIdx >= 1 ? (activeIdx > 1 ? 'completed' : 'active') : ''}`}>
            <div className="step-circle">{activeIdx > 1 ? '✓' : '1'}</div>
            <span className="step-node-text">Search</span>
          </div>
          <div className={`step-line ${activeIdx > 1 ? 'filled' : ''}`}></div>
          
          <div className={`step-node ${activeIdx >= 2 ? (activeIdx > 2 ? 'completed' : 'active') : ''}`}>
            <div className="step-circle">{activeIdx > 2 ? '✓' : '2'}</div>
            <span className="step-node-text">Flights</span>
          </div>
          <div className={`step-line ${activeIdx > 2 ? 'filled' : ''}`}></div>

          <div className={`step-node ${activeIdx >= 3 ? (activeIdx > 3 ? 'completed' : 'active') : ''}`}>
            <div className="step-circle">{activeIdx > 3 ? '✓' : '3'}</div>
            <span className="step-node-text">Passenger</span>
          </div>
          <div className={`step-line ${activeIdx > 3 ? 'filled' : ''}`}></div>

          <div className={`step-node ${activeIdx >= 4 ? (activeIdx > 4 ? 'completed' : 'active') : ''}`}>
            <div className="step-circle">{activeIdx > 4 ? '✓' : '4'}</div>
            <span className="step-node-text">Seats</span>
          </div>
          <div className={`step-line ${activeIdx > 4 ? 'filled' : ''}`}></div>

          <div className={`step-node ${activeIdx >= 5 ? 'completed' : ''}`}>
            <div className="step-circle">5</div>
            <span className="step-node-text">Boarding Pass</span>
          </div>
        </div>
      )}

      {/* Dynamic Screen Render */}
      <main className="app-main-content" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
        {step === "auth" && (
          <AuthScreen onLocalSignIn={(userData) => {
            setUser(userData);
            setStep("search");
          }} />
        )}

        {step === "search" && (
          <FlightSearch onSearch={handleSearch} />
        )}
        
        {step === "flights" && (
          <FlightList
            flights={flights}
            passengers={searchCriteria.passengers}
            onSelectFlight={handleSelectFlight}
            onBack={() => setStep("search")}
          />
        )}

        {step === "booking" && (
          <BookingForm
            flight={selectedFlight}
            cabinClass={cabinClass}
            passengersCount={searchCriteria.passengers}
            onSubmit={handleBookingSubmit}
            onBack={() => setStep("flights")}
            user={user}
          />
        )}

        {step === "seats" && (
          <SeatSelector
            flight={selectedFlight}
            cabinClass={cabinClass}
            passengerNames={passengerData.passengers}
            onSubmit={handleSeatsConfirm}
            onBack={() => setStep("booking")}
            onUpgradeCabin={(newClass) => setCabinClass(newClass)}
          />
        )}

        {step === "boarding" && (
          <BoardingPass
            flight={selectedFlight}
            cabinClass={cabinClass}
            passengerData={passengerData}
            selectedSeats={selectedSeats}
            onReset={handleReset}
            user={user}
          />
        )}

        {step === "my-bookings" && (
          <MyBookings
            user={user}
            onBack={() => setStep("search")}
          />
        )}
      </main>

      {/* Styled Footer */}
      <footer style={{
        marginTop: '60px',
        paddingTop: '20px',
        borderTop: '1px solid var(--glass-border)',
        textAlign: 'center',
        fontSize: '0.75rem',
        color: 'var(--text-muted)'
      }}>
        © 2026 AeroReserve Airlines. All rights reserved. Premium Air Services Group.
      </footer>

      <style>{`
        .nav-item-hover {
          transition: var(--transition-smooth);
        }
        .nav-item-hover:hover {
          color: var(--primary-light);
        }
      `}</style>
    </div>
  );
}
