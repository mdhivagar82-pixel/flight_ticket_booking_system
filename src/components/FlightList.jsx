import React, { useState } from "react";
import { Clock, ArrowRight, Sparkles, Luggage, RotateCcw, Check, ChevronDown, ChevronUp, Star, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import { AIRLINES } from "../data/mockFlights";

export default function FlightList({ flights, passengers, onSelectFlight, onBack }) {
  const [selectedFlightId, setSelectedFlightId] = useState(null);
  const [selectedClass, setSelectedClass] = useState("economy");
  const [sortBy, setSortBy] = useState("price_asc");
  const [filterAirline, setFilterAirline] = useState("all");

  if (!flights || flights.length === 0) {
    return (
      <div className="glass-panel card-body" style={{ textAlign: 'center', padding: '40px' }}>
        <h3>No flights found</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Please try searching other destinations or dates.</p>
        <button onClick={onBack} className="btn btn-secondary" style={{ marginTop: '20px' }}>Go Back</button>
      </div>
    );
  }

  // Filter flights
  const filteredFlights = flights.filter(flight => {
    if (filterAirline === "all") return true;
    return flight.airline === filterAirline;
  });

  // Sort flights
  const sortedFlights = [...filteredFlights].sort((a, b) => {
    if (sortBy === "price_asc") {
      return a.basePrice - b.basePrice;
    } else if (sortBy === "duration_asc") {
      const parseDuration = (d) => {
        const parts = d.split(" ");
        const h = parseInt(parts[0]) || 0;
        const m = parseInt(parts[1]) || 0;
        return h * 60 + m;
      };
      return parseDuration(a.duration) - parseDuration(b.duration);
    } else if (sortBy === "time_asc") {
      return a.departureTime.localeCompare(b.departureTime);
    }
    return 0;
  });

  const handleFlightCardClick = (flightId) => {
    if (selectedFlightId === flightId) {
      setSelectedFlightId(null);
    } else {
      setSelectedFlightId(flightId);
      setSelectedClass("economy"); // reset to economy initially
    }
  };

  const handleBook = (flight) => {
    onSelectFlight(flight, selectedClass);
  };

  return (
    <div style={{ width: '100%', maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Search Metadata & Back Button */}
      <div className="flight-list-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={onBack} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
          ← Edit Search
        </button>
        <div style={{ textAlign: 'right' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>
            {flights[0].fromCity} ({flights[0].from}) to {flights[0].toCity} ({flights[0].to})
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {passengers} passenger{passengers > 1 ? 's' : ''} | Departure Flight
          </p>
        </div>
      </div>

      {/* Sorting & Filtering Toolbar */}
      <div className="glass-panel flight-toolbar" style={{ padding: '16px 24px', display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <SlidersHorizontal size={14} /> Filter Airline:
          </span>
          <select
            value={filterAirline}
            onChange={(e) => setFilterAirline(e.target.value)}
            className="form-input"
            style={{ width: '160px', padding: '6px 12px', fontSize: '0.85rem' }}
          >
            <option value="all">All Airlines</option>
            {AIRLINES.map(airline => (
              <option key={airline.name} value={airline.name}>{airline.name}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ArrowUpDown size={14} /> Sort By:
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="form-input"
            style={{ width: '180px', padding: '6px 12px', fontSize: '0.85rem' }}
          >
            <option value="price_asc">Price: Low to High</option>
            <option value="duration_asc">Duration: Shortest</option>
            <option value="time_asc">Departure: Earliest</option>
          </select>
        </div>
      </div>

      {/* Flight Cards list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {sortedFlights.map((flight, idx) => {
          const isExpanded = selectedFlightId === flight.id;
          const airlineLogo = flight.airlineCode;

          return (
            <div
              key={flight.id}
              className="glass-panel animate-fade-in-up"
              style={{
                animationDelay: `${idx * 0.08}s`,
                overflow: 'hidden',
                borderWidth: isExpanded ? '1px' : '1px',
                borderColor: isExpanded ? 'var(--primary)' : 'var(--glass-border)',
                boxShadow: isExpanded ? '0 8px 32px var(--primary-glow)' : 'var(--glass-shadow)',
                transition: 'var(--transition-smooth)'
              }}
            >
              {/* Flight Summary Card Row */}
              <div
                onClick={() => handleFlightCardClick(flight.id)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 2fr 1fr 1fr',
                  padding: '24px',
                  alignItems: 'center',
                  cursor: 'pointer',
                  gap: '16px'
                }}
                className="flight-summary-row"
              >
                {/* Airline & Rating */}
                <div className="flight-airline-info" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: flight.bgColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    color: flight.color,
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    fontSize: '1.1rem'
                  }}>
                    {airlineLogo}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{flight.airline}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <Star size={12} fill="currentColor" style={{ color: 'var(--accent-gold)' }} />
                      {flight.rating} • {flight.flightNo}
                    </span>
                  </div>
                </div>

                {/* Timeline Route (From -> Duration -> To) */}
                <div className="flight-route-info" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {/* Origin */}
                  <div style={{ textAlign: 'right', minWidth: '60px' }}>
                    <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{flight.departureTime}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{flight.from}</div>
                  </div>

                  {/* Visual Path */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {flight.duration}
                    </span>
                    <div style={{
                      width: '100%',
                      height: '2px',
                      background: 'linear-gradient(90deg, var(--primary-glow), var(--primary-light), var(--primary-glow))',
                      position: 'relative'
                    }}>
                      <div className="airplane-dot" style={{
                        position: 'absolute',
                        right: '10%',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--primary-light)'
                      }}>
                        ✈
                      </div>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: flight.stops > 0 ? 'var(--accent-gold)' : 'var(--success)', marginTop: '4px', fontWeight: 600 }}>
                      {flight.stops > 0 ? `1 Stop via ${flight.layovers[0].split(' ')[0]}` : 'Non-Stop'}
                    </span>
                  </div>

                  {/* Destination */}
                  <div style={{ textAlign: 'left', minWidth: '60px' }}>
                    <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{flight.arrivalTime}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {flight.to} {flight.isNextDay && <span style={{ color: 'var(--accent-gold)', fontSize: '0.7rem', verticalAlign: 'super' }}>+1d</span>}
                    </div>
                  </div>
                </div>

                {/* Price Label */}
                <div className="flight-price-info" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>From</div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    ${flight.basePrice}
                  </div>
                </div>

                {/* Trigger Button */}
                <div className="flight-action-info" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px' }}>
                  <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                    {isExpanded ? 'Hide Classes' : 'Select Flight'}
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>

              {/* Class Upgrades Detailed Panels */}
              {isExpanded && (
                <div style={{
                  padding: '24px',
                  background: 'rgba(0, 0, 0, 0.2)',
                  borderTop: '1px solid var(--glass-border)',
                  animation: 'fadeInUp 0.4s ease forwards'
                }}>
                  <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h5 style={{ fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary-light)' }}>
                      Choose Cabins & Privileges
                    </h5>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      All benefits scale per passenger
                    </span>
                  </div>

                  {/* 4 Cabin Class Grid */}
                  <div className="cabin-upgrade-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: '16px',
                    marginBottom: '24px'
                  }}>
                    {Object.entries(flight.classes).map(([classKey, classObj]) => {
                      const isSelected = selectedClass === classKey;
                      const totalPrice = classObj.price * passengers;
                      
                      let accentColor = "var(--primary-light)";
                      if (classKey === "premiumEconomy") accentColor = "var(--accent-cyan)";
                      if (classKey === "business") accentColor = "var(--accent-purple)";
                      if (classKey === "first") accentColor = "var(--accent-gold)";

                      return (
                        <div
                          key={classKey}
                          onClick={() => setSelectedClass(classKey)}
                          className="glass-card"
                          style={{
                            padding: '20px',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            borderWidth: isSelected ? '2px' : '1px',
                            borderColor: isSelected ? accentColor : 'var(--glass-border)',
                            boxShadow: isSelected ? `0 0 16px ${classKey === "first" ? 'var(--accent-gold-glow)' : 'var(--primary-glow)'}` : 'none',
                            transform: isSelected ? 'scale(1.02)' : 'none',
                            backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.01)',
                            borderRadius: '12px'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {classObj.label}
                              </span>
                              {isSelected && <Check size={16} style={{ color: accentColor }} />}
                            </div>
                            <div style={{ fontSize: '1.45rem', fontWeight: 800, margin: '8px 0 2px 0' }}>
                              ${totalPrice}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                              Total for {passengers} pax (${classObj.price} each)
                            </div>

                            {/* Bullet Features */}
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', padding: 0 }}>
                              <li style={featureItemStyles}>
                                <Luggage size={12} style={{ color: accentColor, flexShrink: 0 }} />
                                <span>{classObj.baggage}</span>
                              </li>
                              <li style={featureItemStyles}>
                                <RotateCcw size={12} style={{ color: accentColor, flexShrink: 0 }} />
                                <span>{classObj.refundPolicy}</span>
                              </li>
                              {classObj.features.slice(0, 3).map((feat, fIdx) => (
                                <li key={fIdx} style={featureItemStyles}>
                                  <Sparkles size={12} style={{ color: accentColor, flexShrink: 0 }} />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div style={{ marginTop: '20px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.03)' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isSelected ? accentColor : 'var(--text-secondary)' }}>
                              {isSelected ? 'Upgrade Selected' : 'Select Class'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Action Booking Drawer */}
                  <div className="booking-drawer" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '20px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Selected Travel Experience</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{flight.airline}</span>
                        <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                        <span style={{ color: 'var(--primary-light)' }}>
                          {flight.classes[selectedClass].name}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleBook(flight)}
                      className={`btn ${selectedClass === "first" ? "btn-gold" : "btn-primary"}`}
                      style={{ padding: '12px 28px' }}
                    >
                      <Sparkles size={16} />
                      Continue to Passenger Info
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        .flight-summary-row {
          transition: background-color 0.2s ease;
        }
        .flight-summary-row:hover {
          background-color: rgba(255, 255, 255, 0.02);
        }
      `}</style>
    </div>
  );
}

const featureItemStyles = {
  fontSize: '0.72rem',
  color: 'var(--text-secondary)',
  display: 'flex',
  alignItems: 'flex-start',
  gap: '8px',
  lineHeight: '1.3'
};
