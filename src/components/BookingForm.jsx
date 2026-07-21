import React, { useState } from "react";
import { User, Mail, Phone, Calendar, ArrowRight, ShieldCheck } from "lucide-react";

export default function BookingForm({ flight, cabinClass, passengersCount, onSubmit, onBack, user }) {
  // Initialize passenger list state based on passenger count
  const [passengers, setPassengers] = useState(
    Array.from({ length: passengersCount }, (_, idx) => {
      if (idx === 0 && user && user.name) {
        const parts = user.name.split(" ");
        return {
          firstName: parts[0] || "",
          lastName: parts.slice(1).join(" ") || "",
          gender: "male",
          dob: ""
        };
      }
      return {
        firstName: "",
        lastName: "",
        gender: "male",
        dob: ""
      };
    })
  );

  const [contactEmail, setContactEmail] = useState(user && user.email ? user.email : "");
  const [contactMobile, setContactMobile] = useState("");
  const [errors, setErrors] = useState({});

  const handlePassengerChange = (index, field, value) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate passengers
    passengers.forEach((p, idx) => {
      if (!p.firstName.trim()) {
        newErrors[`p_${idx}_firstName`] = "First name is required.";
      }
      if (!p.lastName.trim()) {
        newErrors[`p_${idx}_lastName`] = "Last name is required.";
      }
      if (!p.dob) {
        newErrors[`p_${idx}_dob`] = "Date of birth is required.";
      }
    });

    // Validate Contact
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!contactEmail.trim()) {
      newErrors.contactEmail = "Email address is required.";
    } else if (!emailRegex.test(contactEmail)) {
      newErrors.contactEmail = "Please enter a valid email address.";
    }

    const mobileRegex = /^[0-9+() -]{8,15}$/;
    if (!contactMobile.trim()) {
      newErrors.contactMobile = "Mobile number is required.";
    } else if (!mobileRegex.test(contactMobile)) {
      newErrors.contactMobile = "Please enter a valid mobile number (8-15 digits).";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({
        passengers,
        contact: {
          email: contactEmail,
          mobile: contactMobile
        }
      });
    }
  };

  const classDetails = flight.classes[cabinClass];
  const ticketCost = classDetails.price * passengersCount;
  const taxes = Math.floor(ticketCost * 0.08) + 15 * passengersCount; // 8% + $15 per pax fee
  const totalCost = ticketCost + taxes;

  return (
    <div className="booking-layout-grid" style={{
      width: '100%',
      maxWidth: '1000px',
      margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: '1.7fr 1fr',
      gap: '24px',
      alignItems: 'start'
    }}>
      {/* Left side: Booking details form */}
      <div className="glass-panel animate-fade-in-up glow-effect booking-form-panel">
        <div className="card-header">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Passenger Details</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Please fill in details matching government travel IDs.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Passenger loops */}
          {passengers.map((passenger, index) => {
            const isPrimary = index === 0;
            return (
              <div
                key={index}
                style={{
                  paddingBottom: index < passengers.length - 1 ? '32px' : '0',
                  borderBottom: index < passengers.length - 1 ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px'
                }}
              >
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary-light)' }}>
                  <span style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    color: 'var(--primary-light)'
                  }}>
                    {index + 1}
                  </span>
                  Passenger {index + 1} {isPrimary && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>(Primary Passenger)</span>}
                </h4>

                <div className="passenger-name-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {/* First Name */}
                  <div className="form-group">
                    <label className="form-label" htmlFor={`p-${index}-fname`}>First Name</label>
                    <div style={{ position: 'relative' }}>
                      <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        id={`p-${index}-fname`}
                        type="text"
                        placeholder="John"
                        value={passenger.firstName}
                        onChange={(e) => handlePassengerChange(index, "firstName", e.target.value)}
                        className="form-input"
                        style={{ paddingLeft: '38px', borderColor: errors[`p_${index}_firstName`] ? 'var(--error)' : 'var(--glass-border)' }}
                      />
                    </div>
                    {errors[`p_${index}_firstName`] && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors[`p_${index}_firstName`]}</span>
                    )}
                  </div>

                  {/* Last Name */}
                  <div className="form-group">
                    <label className="form-label" htmlFor={`p-${index}-lname`}>Last Name</label>
                    <div style={{ position: 'relative' }}>
                      <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        id={`p-${index}-lname`}
                        type="text"
                        placeholder="Doe"
                        value={passenger.lastName}
                        onChange={(e) => handlePassengerChange(index, "lastName", e.target.value)}
                        className="form-input"
                        style={{ paddingLeft: '38px', borderColor: errors[`p_${index}_lastName`] ? 'var(--error)' : 'var(--glass-border)' }}
                      />
                    </div>
                    {errors[`p_${index}_lastName`] && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors[`p_${index}_lastName`]}</span>
                    )}
                  </div>
                </div>

                <div className="passenger-details-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '16px' }}>
                  {/* Gender */}
                  <div className="form-group">
                    <label className="form-label" htmlFor={`p-${index}-gender`}>Gender</label>
                    <select
                      id={`p-${index}-gender`}
                      value={passenger.gender}
                      onChange={(e) => handlePassengerChange(index, "gender", e.target.value)}
                      className="form-input"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Date of Birth */}
                  <div className="form-group">
                    <label className="form-label" htmlFor={`p-${index}-dob`}>Date of Birth</label>
                    <div style={{ position: 'relative' }}>
                      <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                      <input
                        id={`p-${index}-dob`}
                        type="date"
                        max={new Date().toISOString().split("T")[0]}
                        value={passenger.dob}
                        onChange={(e) => handlePassengerChange(index, "dob", e.target.value)}
                        className="form-input"
                        style={{ paddingLeft: '38px', borderColor: errors[`p_${index}_dob`] ? 'var(--error)' : 'var(--glass-border)' }}
                      />
                    </div>
                    {errors[`p_${index}_dob`] && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors[`p_${index}_dob`]}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Contact Details Header */}
          <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '24px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--primary-light)', marginBottom: '16px' }}>
              Contact Information
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Your electronic boarding passes and flight updates will be sent here.
            </p>

            <div className="contact-info-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {/* Email Address */}
              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="john.doe@example.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '38px', borderColor: errors.contactEmail ? 'var(--error)' : 'var(--glass-border)' }}
                  />
                </div>
                {errors.contactEmail && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors.contactEmail}</span>
                )}
              </div>

              {/* Mobile Number */}
              <div className="form-group">
                <label className="form-label" htmlFor="contact-phone">Mobile Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="contact-phone"
                    type="tel"
                    placeholder="+1 555-0199"
                    value={contactMobile}
                    onChange={(e) => setContactMobile(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '38px', borderColor: errors.contactMobile ? 'var(--error)' : 'var(--glass-border)' }}
                  />
                </div>
                {errors.contactMobile && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors.contactMobile}</span>
                )}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="form-actions" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
            <button type="button" onClick={onBack} className="btn btn-secondary">
              Back to Flights
            </button>
            
            <button type="submit" className="btn btn-primary">
              <ShieldCheck size={18} />
              Proceed to Seat Map
              <ArrowRight size={16} />
            </button>
          </div>

        </form>
      </div>

      {/* Right side: Selected Flight Summary Sidebar */}
      <div className="glass-panel animate-slide-in-right delay-100 booking-sidebar" style={{ position: 'sticky', top: '24px' }}>
        <div className="card-header" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Booking Summary</h3>
        </div>
        
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Airline flight info */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: flight.bgColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              color: flight.color,
              fontSize: '0.85rem'
            }}>
              {flight.airlineCode}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{flight.airline}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Flight {flight.flightNo} • {classDetails.name}</div>
            </div>
          </div>

          {/* Departure / Arrival route summary */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{flight.departureTime}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{flight.from}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', flex: 1 }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{flight.duration}</span>
              <div style={{ width: '60%', height: '1px', background: 'var(--glass-border)', position: 'relative' }}>
                <span style={{ position: 'absolute', top: '-5px', right: '40%', fontSize: '8px' }}>✈</span>
              </div>
              <span style={{ fontSize: '0.65rem', color: 'var(--success)' }}>{flight.stops === 0 ? 'Non-Stop' : '1 Stop'}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{flight.arrivalTime}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{flight.to}</div>
            </div>
          </div>

          {/* Pricing break down */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Base Fare ({passengersCount}x)</span>
              <span>${ticketCost}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Taxes & Fees</span>
              <span>${taxes}</span>
            </div>
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 700,
              fontSize: '1rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              paddingTop: '12px',
              marginTop: '4px',
              color: 'var(--text-primary)'
            }}>
              <span>Total Price</span>
              <span style={{ color: 'var(--primary-light)' }}>${totalCost}</span>
            </div>
          </div>

          <div style={{
            fontSize: '0.7rem',
            color: 'var(--text-muted)',
            textAlign: 'center',
            marginTop: '10px'
          }}>
            Prices inclusive of carbon offset contributions.
          </div>
        </div>
      </div>
    </div>
  );
}
