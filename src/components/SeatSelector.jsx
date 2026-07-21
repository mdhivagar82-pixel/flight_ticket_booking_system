import React, { useState } from "react";
import { Armchair, Check, Users, ShieldAlert } from "lucide-react";

export default function SeatSelector({ flight, cabinClass, passengerNames, onSubmit, onBack, onUpgradeCabin }) {
  // Map all 6 cabinClasses to allowed rows
  const classRowRanges = {
    first: { start: 1, end: 2, label: "First Class Suite", cols: ["A", "C", "D", "F"] },
    business: { start: 3, end: 4, label: "Business Cabin", cols: ["A", "C", "D", "F"] },
    premiumEconomy: { start: 5, end: 6, label: "Premium Economy", cols: ["A", "B", "C", "D", "E", "F"] },
    economyFlex: { start: 7, end: 8, label: "Economy Flex", cols: ["A", "B", "C", "D", "E", "F"] },
    economy: { start: 9, end: 10, label: "Economy Classic", cols: ["A", "B", "C", "D", "E", "F"] },
    economyLite: { start: 11, end: 12, label: "Economy Lite", cols: ["A", "B", "C", "D", "E", "F"] }
  };

  const currentRange = classRowRanges[cabinClass] || classRowRanges.economy;
  const totalPassengers = passengerNames.length;

  const [activePassengerIdx, setActivePassengerIdx] = useState(0);
  const [selectedSeats, setSelectedSeats] = useState(Array(totalPassengers).fill(""));

  // Mock occupied seats
  const isSeatOccupied = (row, col) => {
    // Deterministic occupation based on row/col numbers
    return (row + col.charCodeAt(0)) % 3 === 0;
  };

  const handleSeatClick = (seatCode, row) => {
    // Check if the seat is within the allowed rows for the class booked
    if (row < currentRange.start || row > currentRange.end) {
      // Find target class
      const targetClassEntry = Object.entries(classRowRanges).find(
        ([_, range]) => row >= range.start && row <= range.end
      );
      if (targetClassEntry) {
        const [targetKey, targetRange] = targetClassEntry;
        const currentPrice = flight.classes[cabinClass]?.price || 0;
        const targetPrice = flight.classes[targetKey]?.price || 0;
        const priceDiff = targetPrice - currentPrice;

        if (priceDiff > 0) {
          if (window.confirm(`Upgrade to ${targetRange.label} for an additional $${priceDiff} per passenger?`)) {
            if (onUpgradeCabin) {
              onUpgradeCabin(targetKey);
            }
          }
        } else {
          if (window.confirm(`Switch cabin class to ${targetRange.label}?`)) {
            if (onUpgradeCabin) {
              onUpgradeCabin(targetKey);
            }
          }
        }
      }
      return;
    }

    // Check if already selected by another passenger in this booking
    const occupiedIdx = selectedSeats.indexOf(seatCode);
    if (occupiedIdx !== -1 && occupiedIdx !== activePassengerIdx) {
      return;
    }

    const updated = [...selectedSeats];
    if (updated[activePassengerIdx] === seatCode) {
      updated[activePassengerIdx] = "";
    } else {
      updated[activePassengerIdx] = seatCode;
      
      // Auto advance to next passenger who hasn't selected a seat
      const nextEmptyIdx = updated.findIndex((seat, idx) => seat === "" && idx !== activePassengerIdx);
      if (nextEmptyIdx !== -1) {
        setTimeout(() => setActivePassengerIdx(nextEmptyIdx), 200);
      }
    }
    setSelectedSeats(updated);
  };

  const handleConfirm = () => {
    if (selectedSeats.some(seat => seat === "")) return;
    onSubmit(selectedSeats);
  };

  const allSeatsSelected = selectedSeats.every(seat => seat !== "");

  // Generate row elements
  const rows = [];
  const startRow = 1;
  const endRow = 12;

  for (let r = startRow; r <= endRow; r++) {
    let rowClass = "economy";
    if (r <= 2) rowClass = "first";
    else if (r <= 4) rowClass = "business";
    else if (r <= 6) rowClass = "premiumEconomy";
    else if (r <= 8) rowClass = "economyFlex";
    else if (r <= 10) rowClass = "economy";
    else rowClass = "economyLite";

    rows.push({
      number: r,
      classType: rowClass
    });
  }

  return (
    <div className="seat-selector-layout-grid" style={{
      width: '100%',
      maxWidth: '1000px',
      margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: '1.2fr 1fr',
      gap: '24px',
      alignItems: 'start'
    }}>
      
      {/* Left Column: Premium Cabin 2D Seat Map */}
      <div className="glass-panel animate-fade-in-up glow-effect" style={{ padding: '24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span className="badge badge-primary" style={{ marginBottom: '8px' }}>
            Aircraft Cabin Layout
          </span>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Select Your Seats</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Currently configuring seats for: <strong style={{ color: 'var(--primary-light)' }}>
              {passengerNames[activePassengerIdx].firstName} {passengerNames[activePassengerIdx].lastName}
            </strong>
          </p>
        </div>

        {/* Passenger Selection Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', overflowX: 'auto', paddingBottom: '8px' }}>
          {passengerNames.map((p, idx) => {
            const isSelected = activePassengerIdx === idx;
            const hasSeat = selectedSeats[idx] !== "";
            return (
              <button
                key={idx}
                onClick={() => setActivePassengerIdx(idx)}
                className="btn btn-secondary"
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  justifyContent: 'center',
                  whiteSpace: 'nowrap',
                  borderWidth: isSelected ? '1px' : '1px',
                  borderColor: isSelected ? 'var(--primary)' : 'var(--glass-border)',
                  background: isSelected ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.02)'
                }}
              >
                <Users size={12} style={{ color: isSelected ? 'var(--primary-light)' : 'var(--text-secondary)' }} />
                <span>{p.firstName || `Pax ${idx + 1}`}</span>
                {hasSeat ? (
                  <span style={{
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: 'var(--success)',
                    color: '#000',
                    fontWeight: 700,
                    fontSize: '0.7rem'
                  }}>
                    {selectedSeats[idx]}
                  </span>
                ) : (
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--error)' }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Seat Legend */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '16px',
          fontSize: '0.75rem',
          color: 'var(--text-secondary)',
          marginBottom: '24px',
          borderBottom: '1px solid var(--glass-border)',
          paddingBottom: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.02)' }}></span>
            <span>Available</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '4px', background: 'rgba(255, 255, 255, 0.08)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>x</span>
            <span>Occupied</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '4px', background: 'var(--primary)', boxShadow: '0 0 8px var(--primary-glow)' }}></span>
            <span>Selected</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.01)', opacity: 0.25 }}></span>
            <span>Other Class</span>
          </div>
        </div>

        {/* Dynamic Cabin Layout Scroll Container */}
        <div style={{
          maxHeight: '400px',
          overflowY: 'auto',
          padding: '16px',
          backgroundColor: 'rgba(0,0,0,0.2)',
          borderRadius: '12px',
          border: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {/* Cockpit Indicator */}
          <div style={{
            textAlign: 'center',
            padding: '8px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px dashed var(--glass-border)',
            borderRadius: '16px 16px 4px 4px',
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            marginBottom: '10px'
          }}>
            ▲ FRONT OF AIRCRAFT / COCKPIT ▲
          </div>

          {/* Seat Rows rendering */}
          {rows.map(row => {
            const isRowInBookedClass = row.number >= currentRange.start && row.number <= currentRange.end;
            const cols = row.classType === "first" || row.classType === "business"
              ? ["A", "C", "D", "F"]
              : ["A", "B", "C", "D", "E", "F"];

            return (
              <div
                key={row.number}
                style={{
                  display: 'grid',
                  gridTemplateColumns: cols.length === 4 ? '1fr 1fr 40px 1fr 1fr' : '1fr 1fr 1fr 40px 1fr 1fr 1fr',
                  alignItems: 'center',
                  opacity: isRowInBookedClass ? 1 : 0.25,
                  pointerEvents: isRowInBookedClass ? 'auto' : 'none',
                  transition: 'var(--transition-smooth)'
                }}
              >
                {/* Left Columns */}
                {cols.slice(0, cols.length / 2).map(col => {
                  const seatCode = `${row.number}${col}`;
                  const isOccupied = isSeatOccupied(row.number, col);
                  const isSelectedByActive = selectedSeats[activePassengerIdx] === seatCode;
                  const selectedByOtherIdx = selectedSeats.indexOf(seatCode);
                  const isSelectedByOther = selectedByOtherIdx !== -1 && selectedByOtherIdx !== activePassengerIdx;

                  return (
                    <button
                      key={col}
                      onClick={() => !isOccupied && handleSeatClick(seatCode, row.number)}
                      disabled={isOccupied}
                      title={isOccupied ? `Seat ${seatCode} (Occupied)` : `Select Seat ${seatCode}`}
                      className="seat-button"
                      style={getSeatStyles(isOccupied, isSelectedByActive, isSelectedByOther, row.classType)}
                    >
                      <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>{col}</span>
                    </button>
                  );
                })}

                {/* Aisle Row Number */}
                <div style={{
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  color: isRowInBookedClass ? 'var(--primary-light)' : 'var(--text-muted)'
                }}>
                  {row.number}
                </div>

                {/* Right Columns */}
                {cols.slice(cols.length / 2).map(col => {
                  const seatCode = `${row.number}${col}`;
                  const isOccupied = isSeatOccupied(row.number, col);
                  const isSelectedByActive = selectedSeats[activePassengerIdx] === seatCode;
                  const selectedByOtherIdx = selectedSeats.indexOf(seatCode);
                  const isSelectedByOther = selectedByOtherIdx !== -1 && selectedByOtherIdx !== activePassengerIdx;

                  return (
                    <button
                      key={col}
                      onClick={() => !isOccupied && handleSeatClick(seatCode, row.number)}
                      disabled={isOccupied}
                      title={isOccupied ? `Seat ${seatCode} (Occupied)` : `Select Seat ${seatCode}`}
                      className="seat-button"
                      style={getSeatStyles(isOccupied, isSelectedByActive, isSelectedByOther, row.classType)}
                    >
                      <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>{col}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Active Booking Confirmation Box */}
      <div className="glass-panel animate-slide-in-right delay-100 seat-selector-sidebar" style={{ position: 'sticky', top: '24px' }}>
        <div className="card-header">
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Seat Selections</h3>
        </div>

        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Selected Travel Cabin</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: '2px', color: 'var(--primary-light)' }}>
              {currentRange.label} (Rows {currentRange.start}-{currentRange.end})
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {passengerNames.map((p, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem' }}>
                    {p.firstName} {p.lastName}
                  </span>
                  {selectedSeats[idx] ? (
                    <span style={{
                      fontWeight: 700,
                      padding: '4px 10px',
                      background: 'rgba(59, 130, 246, 0.15)',
                      border: '1px solid var(--primary-light)',
                      borderRadius: '4px',
                      color: 'var(--primary-light)',
                      fontSize: '0.85rem'
                    }}>
                      Seat {selectedSeats[idx]}
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldAlert size={12} /> Needs Seat
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {!allSeatsSelected && (
            <div className="alert alert-warning" style={{ fontSize: '0.75rem', gap: '6px' }}>
              <span>Please select a seat for all passengers before proceeding.</span>
            </div>
          )}

          <div className="seat-selector-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
            <button
              onClick={handleConfirm}
              disabled={!allSeatsSelected}
              className={`btn ${cabinClass === "first" ? "btn-gold" : "btn-primary"}`}
              style={{ width: '100%', opacity: allSeatsSelected ? 1 : 0.6, cursor: allSeatsSelected ? 'pointer' : 'not-allowed' }}
            >
              <Check size={16} />
              Confirm Seats & Book
            </button>

            <button onClick={onBack} className="btn btn-secondary" style={{ width: '100%' }}>
              Back to passenger details
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        .seat-button {
          height: 38px;
          margin: 4px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
      `}</style>
    </div>
  );
}

// Seat style generator based on status and class
function getSeatStyles(isOccupied, isSelectedByActive, isSelectedByOther, classType) {
  const base = {
    border: '1px solid var(--glass-border)',
    background: 'rgba(255, 255, 255, 0.02)',
    color: 'var(--text-primary)'
  };

  if (isOccupied) {
    return {
      border: '1px solid transparent',
      background: 'rgba(255, 255, 255, 0.08)',
      color: 'var(--text-muted)',
      opacity: 0.5,
      cursor: 'not-allowed'
    };
  }

  if (isSelectedByActive) {
    let selectedBg = 'var(--primary)';
    let selectedShadow = '0 0 10px var(--primary-glow)';
    if (classType === 'first') {
      selectedBg = 'var(--accent-gold)';
      selectedShadow = '0 0 10px var(--accent-gold-glow)';
    } else if (classType === 'business') {
      selectedBg = 'var(--accent-purple)';
      selectedShadow = '0 0 10px rgba(139, 92, 246, 0.4)';
    }

    return {
      border: '1px solid transparent',
      background: selectedBg,
      color: '#000',
      fontWeight: 800,
      boxShadow: selectedShadow
    };
  }

  if (isSelectedByOther) {
    return {
      border: '1px dashed var(--primary-light)',
      background: 'rgba(59, 130, 246, 0.2)',
      color: 'var(--primary-light)',
      fontWeight: 700
    };
  }

  // Hover animations/colors based on class type
  return base;
}
