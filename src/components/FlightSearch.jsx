import React, { useState, useEffect, useRef } from "react";
import { AIRPORTS } from "../data/mockFlights";
import { PlaneTakeoff, PlaneLanding, Calendar, Users, ArrowLeftRight, Search, Navigation } from "lucide-react";

export default function FlightSearch({ onSearch }) {
  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [selectedFrom, setSelectedFrom] = useState(null);
  const [selectedTo, setSelectedTo] = useState(null);
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  
  // Set tomorrow's date as default
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };
  
  const [departureDate, setDepartureDate] = useState(getTomorrowDate());
  const [passengers, setPassengers] = useState(1);
  const [initialClass, setInitialClass] = useState("economy");
  const [errorMsg, setErrorMsg] = useState("");

  const fromRef = useRef(null);
  const toRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (fromRef.current && !fromRef.current.contains(event.target)) {
        setShowFromDropdown(false);
      }
      if (toRef.current && !toRef.current.contains(event.target)) {
        setShowToDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredFromAirports = AIRPORTS.filter(airport => {
    const searchStr = `${airport.code} ${airport.name} ${airport.city} ${airport.country}`.toLowerCase();
    return searchStr.includes(fromQuery.toLowerCase());
  });

  const filteredToAirports = AIRPORTS.filter(airport => {
    const searchStr = `${airport.code} ${airport.name} ${airport.city} ${airport.country}`.toLowerCase();
    return searchStr.includes(toQuery.toLowerCase());
  });

  const handleSwap = () => {
    const tempAirport = selectedFrom;
    const tempQuery = fromQuery;
    
    setSelectedFrom(selectedTo);
    setFromQuery(toQuery);
    
    setSelectedTo(tempAirport);
    setToQuery(tempQuery);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!selectedFrom) {
      setErrorMsg("Please select a departure airport from the list.");
      return;
    }
    if (!selectedTo) {
      setErrorMsg("Please select a destination airport from the list.");
      return;
    }
    if (selectedFrom.code === selectedTo.code) {
      setErrorMsg("Departure and Destination airports cannot be the same.");
      return;
    }
    if (!departureDate) {
      setErrorMsg("Please select a travel date.");
      return;
    }
    setErrorMsg("");
    onSearch({
      from: selectedFrom.code,
      to: selectedTo.code,
      date: departureDate,
      passengers,
      initialClass
    });
  };

  return (
    <div className="glass-panel animate-fade-in-up glow-effect search-panel" style={{ width: '100%', maxWidth: '900px', margin: '0 auto' }}>
      <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Navigation size={20} style={{ color: 'var(--primary-light)' }} />
            Book Your Next Flight
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Explore premium destinations with absolute comfort
          </p>
        </div>
      </div>
      
      <div className="card-body">
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {errorMsg && (
            <div className="alert alert-danger" style={{ animation: 'fadeInUp 0.3s ease' }}>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Departure & Destination Row */}
          <div className="route-inputs-grid" style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            gap: '12px',
            alignItems: 'center',
            position: 'relative'
          }}>
            {/* FROM FIELD */}
            <div className="form-group" ref={fromRef} style={{ position: 'relative' }}>
              <label className="form-label" htmlFor="from-input">Origin</label>
              <div style={{ position: 'relative' }}>
                <PlaneTakeoff size={18} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }} />
                <input
                  id="from-input"
                  type="text"
                  placeholder="Where from?"
                  value={fromQuery}
                  onChange={(e) => {
                    setFromQuery(e.target.value);
                    setSelectedFrom(null); // Clear selected if user edits
                    setShowFromDropdown(true);
                  }}
                  onFocus={() => setShowFromDropdown(true)}
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  autoComplete="off"
                />
              </div>
              
              {showFromDropdown && (
                <div style={dropdownStyles}>
                  {filteredFromAirports.length > 0 ? (
                    filteredFromAirports.map(airport => (
                      <div
                        key={airport.code}
                        onClick={() => {
                          setSelectedFrom(airport);
                          setFromQuery(`${airport.city} (${airport.code})`);
                          setShowFromDropdown(false);
                        }}
                        style={dropdownItemStyles}
                        className="dropdown-item"
                      >
                        <div style={{ fontWeight: 600 }}>{airport.city} ({airport.code})</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {airport.name}, {airport.country}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      No airports found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* SWAP BUTTON */}
            <button
              type="button"
              onClick={handleSwap}
              className="btn btn-secondary swap-button"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
                marginTop: '22px',
                zIndex: 2
              }}
              title="Swap Origins"
            >
              <ArrowLeftRight size={16} />
            </button>

            {/* TO FIELD */}
            <div className="form-group" ref={toRef} style={{ position: 'relative' }}>
              <label className="form-label" htmlFor="to-input">Destination</label>
              <div style={{ position: 'relative' }}>
                <PlaneLanding size={18} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }} />
                <input
                  id="to-input"
                  type="text"
                  placeholder="Where to?"
                  value={toQuery}
                  onChange={(e) => {
                    setToQuery(e.target.value);
                    setSelectedTo(null);
                    setShowToDropdown(true);
                  }}
                  onFocus={() => setShowToDropdown(true)}
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  autoComplete="off"
                />
              </div>
              
              {showToDropdown && (
                <div style={dropdownStyles}>
                  {filteredToAirports.length > 0 ? (
                    filteredToAirports.map(airport => (
                      <div
                        key={airport.code}
                        onClick={() => {
                          setSelectedTo(airport);
                          setToQuery(`${airport.city} (${airport.code})`);
                          setShowToDropdown(false);
                        }}
                        style={dropdownItemStyles}
                        className="dropdown-item"
                      >
                        <div style={{ fontWeight: 600 }}>{airport.city} ({airport.code})</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {airport.name}, {airport.country}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      No airports found
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Date, Passengers, & Class Row */}
          <div className="search-params-grid" style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1.5fr',
            gap: '16px'
          }}>
            {/* DATE SELECT */}
            <div className="form-group">
              <label className="form-label" htmlFor="date-input">Departure Date</label>
              <div style={{ position: 'relative' }}>
                <Calendar size={18} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none'
                }} />
                <input
                  id="date-input"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            {/* PASSENGERS SELECT */}
            <div className="form-group">
              <label className="form-label" htmlFor="passengers-input">Passengers</label>
              <div style={{ position: 'relative' }}>
                <Users size={18} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none'
                }} />
                <select
                  id="passengers-input"
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                >
                  <option value={1}>1 Passenger</option>
                  <option value={2}>2 Passengers</option>
                  <option value={3}>3 Passengers</option>
                  <option value={4}>4 Passengers</option>
                  <option value={5}>5 Passengers</option>
                </select>
              </div>
            </div>

            {/* TRAVEL CLASS SELECT */}
            <div className="form-group">
              <label className="form-label" htmlFor="class-input">Preferred Class</label>
              <select
                id="class-input"
                value={initialClass}
                onChange={(e) => setInitialClass(e.target.value)}
                className="form-input"
              >
                <option value="economyLite">Economy Lite</option>
                <option value="economy">Economy Classic</option>
                <option value="economyFlex">Economy Flex</option>
                <option value="premiumEconomy">Premium Economy</option>
                <option value="business">Business Class</option>
                <option value="first">First Class Suite</option>
              </select>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <div className="search-submit-container" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', maxWidth: '240px', padding: '14px 28px', fontSize: '1rem' }}>
              <Search size={18} />
              Search Flights
            </button>
          </div>

        </form>
      </div>

      {/* Styled hover states for dropdown items using JS to keep in one file */}
      <style>{`
        .dropdown-item {
          transition: background-color 0.2s ease, padding-left 0.2s ease;
        }
        .dropdown-item:hover {
          background-color: rgba(255, 255, 255, 0.06) !important;
          padding-left: 16px !important;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

// Inline styles for glassmorphic elements
const dropdownStyles = {
  position: 'absolute',
  top: 'calc(100% + 4px)',
  left: 0,
  right: 0,
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid var(--glass-border)',
  borderRadius: 'var(--radius-sm)',
  boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
  maxHeight: '220px',
  overflowY: 'auto',
  zIndex: 10,
  padding: '6px 0'
};

const dropdownItemStyles = {
  padding: '10px 12px',
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.03)'
};
