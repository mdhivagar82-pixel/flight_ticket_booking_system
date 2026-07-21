import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { Plane, Calendar, Users, ChevronLeft, ArrowRight, Printer, AlertCircle } from "lucide-react";
import BoardingPass from "./BoardingPass";

export default function MyBookings({ user, onBack }) {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPastBooking, setSelectedPastBooking] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      
      let firestoreDocs = [];
      // 1. Fetch from Firestore (No orderBy to avoid composite index requirement!)
      try {
        const q = query(
          collection(db, "bookings"),
          where("userId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
          firestoreDocs.push({ id: doc.id, ...doc.data() });
        });
      } catch (err) {
        console.warn("Firestore fetch failed (falling back to LocalStorage):", err);
      }

      // 2. Fetch from LocalStorage backup
      let localDocs = [];
      try {
        const allLocal = JSON.parse(localStorage.getItem("aero_bookings") || "[]");
        localDocs = allLocal.filter(b => b.userId === user.uid || (user.uid.startsWith("offline") && b.userId.startsWith("offline")));
      } catch (localErr) {
        console.error("Failed to load local backup bookings:", localErr);
      }

      // 3. Merge and deduplicate
      const merged = [...firestoreDocs];
      localDocs.forEach(localItem => {
        const isDuplicate = merged.some(fItem => 
          fItem.flight.flightNo === localItem.flight.flightNo &&
          fItem.flight.date === localItem.flight.date &&
          JSON.stringify(fItem.selectedSeats) === JSON.stringify(localItem.selectedSeats)
        );
        if (!isDuplicate) {
          merged.push(localItem);
        }
      });

      // 4. Sort in-memory by createdAt descending
      merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setBookings(merged);
      setIsLoading(false);
    };

    fetchBookings();
  }, [user]);

  // If a booking is clicked, show its boarding passes
  if (selectedPastBooking) {
    return (
      <div style={{ width: '100%' }}>
        <button
          onClick={() => setSelectedPastBooking(null)}
          className="btn btn-secondary"
          style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <ChevronLeft size={16} />
          Back to Bookings List
        </button>
        <BoardingPass
          flight={selectedPastBooking.flight}
          cabinClass={selectedPastBooking.cabinClass}
          passengerData={selectedPastBooking.passengerData}
          selectedSeats={selectedPastBooking.selectedSeats}
          onReset={() => setSelectedPastBooking(null)}
          user={user}
        />
      </div>
    );
  }

  const formatDate = (dateStr) => {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  const getCabinLabel = (key) => {
    const labels = {
      economyLite: "Economy Lite",
      economy: "Economy Classic",
      economyFlex: "Economy Flex",
      premiumEconomy: "Premium Economy",
      business: "Business Class",
      first: "First Class Suite"
    };
    return labels[key] || key;
  };

  return (
    <div className="glass-panel animate-fade-in-up glow-effect" style={{ width: '100%', maxWidth: '850px', margin: '0 auto', padding: '32px' }}>
      <div className="my-bookings-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
        <div>
          <span className="badge badge-primary" style={{ marginBottom: '6px' }}>Member Portal</span>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Your Flight Bookings</h2>
        </div>
        <button onClick={onBack} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ChevronLeft size={16} />
          Back to Search
        </button>
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', gap: '16px' }}>
          <div className="spinner" style={{
            width: '36px',
            height: '36px',
            border: '3px solid rgba(59, 130, 246, 0.2)',
            borderTopColor: 'var(--primary-light)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Loading bookings from database...</span>
        </div>
      ) : bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <AlertCircle size={32} style={{ color: 'var(--text-muted)' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>No Bookings Found</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '360px', margin: '0 auto' }}>
            You haven't booked any flights under this account yet. Plan your next getaway and retrieve your boarding passes here.
          </p>
          <button onClick={onBack} className="btn btn-primary" style={{ marginTop: '12px' }}>
            Book A Flight Now
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="booking-item-card"
              onClick={() => setSelectedPastBooking(booking)}
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                padding: '20px',
                display: 'grid',
                gridTemplateColumns: '1.5fr 1fr 1fr 0.5fr',
                alignItems: 'center',
                gap: '16px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {/* Route */}
              <div className="booking-item-route">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', fontWeight: 700 }}>
                  <span>{booking.flight.from}</span>
                  <ArrowRight size={14} style={{ color: 'var(--primary-light)' }} />
                  <span>{booking.flight.to}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {booking.flight.airline} • Flight {booking.flight.flightNo}
                </div>
              </div>

              {/* Date & Time */}
              <div className="booking-item-datetime">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                  <Calendar size={12} style={{ color: 'var(--text-muted)' }} />
                  <span>{formatDate(booking.flight.date)}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Departs at {booking.flight.departureTime}
                </div>
              </div>

              {/* Class & Pax */}
              <div className="booking-item-class">
                <span className="badge" style={{
                  padding: '4px 8px',
                  fontSize: '0.7rem',
                  backgroundColor: booking.cabinClass === "first" ? 'rgba(245, 158, 11, 0.15)' : booking.cabinClass === "business" ? 'rgba(139, 92, 246, 0.15)' : 'rgba(255,255,255,0.06)',
                  color: booking.cabinClass === "first" ? 'var(--accent-gold)' : booking.cabinClass === "business" ? 'var(--accent-purple)' : 'var(--text-primary)'
                }}>
                  {getCabinLabel(booking.cabinClass)}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                  <Users size={10} />
                  <span>{booking.passengerData.passengers.length} Passenger(s)</span>
                </div>
              </div>

              {/* Action arrow */}
              <div className="booking-item-action" style={{ textAlign: 'right' }}>
                <button className="btn btn-secondary" style={{ padding: '8px', borderRadius: '50%' }} title="Reprint Ticket">
                  <Printer size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .booking-item-card:hover {
          background-color: rgba(255, 255, 255, 0.05) !important;
          border-color: var(--primary-light) !important;
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
