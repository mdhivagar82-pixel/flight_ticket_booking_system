import React, { useEffect, useRef } from "react";
import { Printer, RefreshCw, Plane, Calendar, ShieldCheck, Sparkles } from "lucide-react";
import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

export default function BoardingPass({ flight, cabinClass, passengerData, selectedSeats, onReset, user }) {
  const classDetails = flight.classes[cabinClass];

  const hasSaved = useRef(false);

  useEffect(() => {
    if (hasSaved.current) return;
    hasSaved.current = true;

    const saveBookingToFirebase = async () => {
      const bookingData = {
        userId: user?.uid || "guest",
        userEmail: user?.email || passengerData.contact.email,
        flight: {
          flightNo: flight.flightNo,
          airline: flight.airline,
          from: flight.from,
          fromCity: flight.fromCity,
          to: flight.to,
          toCity: flight.toCity,
          date: flight.date || new Date().toISOString().split("T")[0],
          departureTime: flight.departureTime,
          arrivalTime: flight.arrivalTime,
          duration: flight.duration,
          bgColor: flight.bgColor,
          color: flight.color,
          airlineCode: flight.airlineCode
        },
        cabinClass,
        passengerData,
        selectedSeats,
        createdAt: new Date().toISOString()
      };

      // 1. Always save to LocalStorage backup first
      try {
        const localBookings = JSON.parse(localStorage.getItem("aero_bookings") || "[]");
        localBookings.unshift({ id: `local-${Date.now()}`, ...bookingData });
        localStorage.setItem("aero_bookings", JSON.stringify(localBookings));
        console.log("Booking saved to LocalStorage backup.");
      } catch (localErr) {
        console.error("Failed to save to localStorage:", localErr);
      }

      // 2. Attempt Firestore save
      try {
        await addDoc(collection(db, "bookings"), bookingData);
        console.log("Booking saved successfully to Firestore.");
      } catch (err) {
        console.error("Failed to save booking to Firestore (offline fallback used):", err);
      }
    };

    saveBookingToFirebase();
  }, [flight, cabinClass, passengerData, selectedSeats, user]);
  
  // Gate and Terminal generator
  const getTerminalAndGate = () => {
    // Deterministic gate based on flight number
    const hash = flight.flightNo.charCodeAt(flight.flightNo.length - 1) || 65;
    const gateNum = (hash % 20) + 1;
    const termLetter = ["A", "B", "C", "T"][hash % 4];
    return { gate: `${termLetter}${gateNum}`, terminal: termLetter };
  };

  const { gate, terminal } = getTerminalAndGate();

  // Departure date formatting
  const formatDate = (dateStr) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  // Boarding time is 45 minutes before departure
  const getBoardingTime = (depTime) => {
    const [h, m] = depTime.split(":").map(Number);
    let totalMins = h * 60 + m - 45;
    if (totalMins < 0) totalMins += 24 * 60;
    const bh = Math.floor(totalMins / 60);
    const bm = totalMins % 60;
    return `${bh.toString().padStart(2, '0')}:${bm.toString().padStart(2, '0')}`;
  };

  const boardingTime = getBoardingTime(flight.departureTime);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Confirmation Banner */}
      <div className="glass-panel animate-fade-in-up confirm-banner" style={{ padding: '24px', textAlign: 'center', borderColor: 'var(--success)', background: 'rgba(16, 185, 129, 0.05)' }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          color: 'var(--success)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px'
        }}>
          <ShieldCheck size={28} />
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Booking Confirmed!</h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Your tickets are ready. We have sent a confirmation email to <strong style={{ color: 'var(--primary-light)' }}>{passengerData.contact.email}</strong>.
        </p>
      </div>

      {/* Boarding Passes list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {passengerData.passengers.map((passenger, index) => {
          const seat = selectedSeats[index];
          const ticketNumber = `ET-${100000 + Math.floor(Math.random() * 900000)}`;

          // Background styles depending on cabin class
          let passHeaderColor = "var(--primary)";
          let passTitle = "BOARDING PASS";
          let premiumClassStyle = {};

          if (cabinClass === "first") {
            passHeaderColor = "var(--accent-gold)";
            passTitle = "FIRST CLASS SUITE";
            premiumClassStyle = {
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(26, 18, 5, 0.95) 100%)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              boxShadow: '0 10px 30px var(--accent-gold-glow)'
            };
          } else if (cabinClass === "business") {
            passHeaderColor = "var(--accent-purple)";
            passTitle = "BUSINESS CLASS";
            premiumClassStyle = {
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(20, 10, 35, 0.95) 100%)',
              border: '1px solid rgba(139, 92, 246, 0.25)',
              boxShadow: '0 10px 30px rgba(139, 92, 246, 0.15)'
            };
          } else if (cabinClass === "premiumEconomy") {
            passHeaderColor = "var(--accent-cyan)";
            passTitle = "PREMIUM ECONOMY";
            premiumClassStyle = {
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(5, 25, 30, 0.95) 100%)',
              border: '1px solid rgba(6, 182, 212, 0.25)'
            };
          }

          return (
            <div
              key={index}
              className="glass-panel animate-fade-in-up printable-pass boarding-pass-card"
              style={{
                display: 'flex',
                borderRadius: '20px',
                overflow: 'hidden',
                position: 'relative',
                animationDelay: `${index * 0.1}s`,
                ...premiumClassStyle
              }}
            >
              {/* Decorative Circle Ticket Notches */}
              <div className="ticket-notch notch-left" style={{
                position: 'absolute',
                top: '50%',
                left: '-10px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-primary)',
                transform: 'translateY(-50%)',
                zIndex: 4,
                boxShadow: 'inset -3px 0 5px rgba(0,0,0,0.5)'
              }} />
              <div className="ticket-notch notch-right" style={{
                position: 'absolute',
                top: '50%',
                right: '-10px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-primary)',
                transform: 'translateY(-50%)',
                zIndex: 4,
                boxShadow: 'inset 3px 0 5px rgba(0,0,0,0.5)'
              }} />

              {/* Main Pass Area */}
              <div className="pass-main-area" style={{ flex: 1, padding: '28px', borderRight: '1px dashed rgba(255,255,255,0.12)', position: 'relative' }}>
                {/* Header info */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      fontWeight: 800,
                      color: passHeaderColor,
                      fontSize: '0.8rem',
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase'
                    }}>
                      {passTitle}
                    </span>
                    {cabinClass === "first" && <Sparkles size={14} style={{ color: 'var(--accent-gold)' }} />}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No: {ticketNumber}</span>
                </div>

                {/* From / To Route Block */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'Montserrat', color: 'var(--text-primary)', lineHeight: 1 }}>{flight.from}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{flight.fromCity}</div>
                  </div>
                  
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', margin: '0 20px' }}>
                    <Plane size={20} style={{ color: passHeaderColor, transform: 'rotate(90deg)' }} />
                    <div style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.1)', margin: '8px 0' }} />
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Flight {flight.flightNo}</span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'Montserrat', color: 'var(--text-primary)', lineHeight: 1 }}>{flight.to}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{flight.toCity}</div>
                  </div>
                </div>

                {/* Grid Metadata */}
                <div className="pass-metadata-grid" style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '16px',
                  backgroundColor: 'rgba(255,255,255,0.01)',
                  padding: '16px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.03)'
                }}>
                  <div>
                    <div style={passMetaLabelStyles}>Passenger</div>
                    <div style={passMetaValueStyles}>{passenger.firstName} {passenger.lastName}</div>
                  </div>
                  <div>
                    <div style={passMetaLabelStyles}>Gate</div>
                    <div style={passMetaValueStyles}>{gate}</div>
                  </div>
                  <div>
                    <div style={passMetaLabelStyles}>Seat</div>
                    <div style={{ ...passMetaValueStyles, color: passHeaderColor }}>{seat}</div>
                  </div>
                  <div>
                    <div style={passMetaLabelStyles}>Boarding</div>
                    <div style={passMetaValueStyles}>{boardingTime}</div>
                  </div>
                </div>

                {/* Schedule details row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} />
                    <span>Date: <strong>{formatDate(flight.date || new Date())}</strong></span>
                  </div>
                  <div>
                    <span>Departure: <strong>{flight.departureTime}</strong></span>
                  </div>
                </div>
              </div>

              {/* Side Boarding Coupon Area */}
              <div className="pass-coupon-area" style={{
                width: '210px',
                padding: '28px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                backgroundColor: 'rgba(0,0,0,0.15)',
                alignItems: 'center'
              }}>
                {/* Micro Airline logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    backgroundColor: flight.bgColor,
                    color: flight.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.7rem'
                  }}>
                    {flight.airlineCode}
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{flight.airline}</span>
                </div>

                {/* Code-bar mock */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', width: '100%', margin: '20px 0' }}>
                  <div style={{
                    background: 'white',
                    padding: '8px',
                    borderRadius: '8px',
                    display: 'inline-block'
                  }}>
                    {/* Simulated barcode lines */}
                    <div style={{
                      display: 'flex',
                      gap: '2px',
                      height: '46px',
                      width: '130px',
                      background: '#fff',
                      alignItems: 'stretch'
                    }}>
                      {[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3, 8, 4, 6].map((w, wIdx) => (
                        <div
                          key={wIdx}
                          style={{
                            flex: w,
                            background: '#000'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                    {ticketNumber}
                  </span>
                </div>

                {/* Seat and Flight Coupon details */}
                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textTransform: 'uppercase' }}>Seat</div>
                    <div style={{ fontWeight: 700, color: passHeaderColor, fontSize: '1rem' }}>{seat}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textTransform: 'uppercase' }}>Class</div>
                    <div style={{ fontWeight: 700 }}>{classDetails.label}</div>
                  </div>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Booking Actions Toolbar */}
      <div className="pass-actions-toolbar" style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '16px' }}>
        <button onClick={handlePrint} className="btn btn-secondary" style={{ padding: '12px 24px' }}>
          <Printer size={18} />
          Print Tickets
        </button>

        <button onClick={onReset} className="btn btn-primary" style={{ padding: '12px 28px' }}>
          <RefreshCw size={16} />
          Book Another Flight
        </button>
      </div>

      {/* CSS Rules specifically for printable passes */}
      <style>{`
        @media print {
          body {
            background: none !important;
            color: #000 !important;
          }
          body::before, body::after, .btn, .step-indicator, .app-header {
            display: none !important;
          }
          .printable-pass {
            background: #ffffff !important;
            color: #000000 !important;
            border: 2px solid #000000 !important;
            box-shadow: none !important;
            page-break-inside: avoid;
            margin-bottom: 20px;
          }
          .printable-pass * {
            color: #000000 !important;
          }
        }
      `}</style>
    </div>
  );
}

const passMetaLabelStyles = {
  fontSize: '0.65rem',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
};

const passMetaValueStyles = {
  fontSize: '0.9rem',
  fontWeight: 700,
  marginTop: '2px',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  overflow: 'hidden'
};
