// Mock Flight Database and Search Engine

export const AIRPORTS = [
  { code: "JFK", name: "John F. Kennedy Intl", city: "New York", country: "United States" },
  { code: "LAX", name: "Los Angeles Intl", city: "Los Angeles", country: "United States" },
  { code: "SFO", name: "San Francisco Intl", city: "San Francisco", country: "United States" },
  { code: "ORD", name: "O'Hare Intl", city: "Chicago", country: "United States" },
  { code: "MIA", name: "Miami Intl", city: "Miami", country: "United States" },
  { code: "LHR", name: "Heathrow Airport", city: "London", country: "United Kingdom" },
  { code: "CDG", name: "Charles de Gaulle", city: "Paris", country: "France" },
  { code: "AMS", name: "Schiphol Airport", city: "Amsterdam", country: "Netherlands" },
  { code: "FRA", name: "Frankfurt Airport", city: "Frankfurt", country: "Germany" },
  { code: "DXB", name: "Dubai Intl Airport", city: "Dubai", country: "United Arab Emirates" },
  { code: "HND", name: "Haneda Airport", city: "Tokyo", country: "Japan" },
  { code: "ICN", name: "Incheon Intl", city: "Seoul", country: "South Korea" },
  { code: "SIN", name: "Changi Airport", city: "Singapore", country: "Singapore" },
  { code: "HKG", name: "Hong Kong Intl", city: "Hong Kong", country: "Hong Kong" },
  { code: "SYD", name: "Kingsford Smith", city: "Sydney", country: "Australia" },
  { code: "MEL", name: "Melbourne Airport", city: "Melbourne", country: "Australia" },
  { code: "BOM", name: "Chhatrapati Shivaji Intl", city: "Mumbai", country: "India" },
  { code: "DEL", name: "Indira Gandhi Intl", city: "New Delhi", country: "India" },
  { code: "BLR", name: "Kempegowda Intl", city: "Bengaluru", country: "India" },
  { code: "YYZ", name: "Pearson Intl", city: "Toronto", country: "Canada" }
];

export const AIRLINES = [
  {
    name: "AeroLux",
    code: "AL",
    color: "var(--accent-gold)",
    bgColor: "rgba(212, 175, 55, 0.1)",
    rating: 4.9,
    description: "Ultra-luxury international travel with personalized cabin service."
  },
  {
    name: "Zenith Air",
    code: "ZA",
    color: "var(--primary-light)",
    bgColor: "rgba(100, 180, 255, 0.1)",
    rating: 4.7,
    description: "Premium business carrier with absolute comfort and connectivity."
  },
  {
    name: "SkyGlide Airways",
    code: "SG",
    color: "var(--accent-cyan)",
    bgColor: "rgba(0, 240, 255, 0.1)",
    rating: 4.4,
    description: "Modern, sustainable, and reliable flights across major globes."
  },
  {
    name: "Horizon Express",
    code: "HE",
    color: "var(--accent-purple)",
    bgColor: "rgba(180, 100, 255, 0.1)",
    rating: 4.2,
    description: "Efficient routes connecting major regional and global hubs."
  }
];

export const CLASS_DETAILS = {
  economyLite: {
    name: "Economy Lite",
    label: "Eco Lite",
    priceMultiplier: 0.85,
    baggage: "1 cabin bag only (7kg), no check-in",
    refundPolicy: "Non-refundable",
    seatSelection: "Random seat allocation only",
    features: [
      "Standard ergonomic seat (30\" legroom)",
      "Complimentary water & light snacks",
      "Standard power outlet",
      "Boarding group 4"
    ]
  },
  economy: {
    name: "Economy Classic",
    label: "Economy",
    priceMultiplier: 1.0,
    baggage: "1 x 23kg check-in, 1 cabin bag (7kg)",
    refundPolicy: "Cancellations allowed with $150 fee",
    seatSelection: "Paid selection (from $15)",
    features: [
      "Standard ergonomic seat (31\" legroom)",
      "Complimentary soft drinks & hot meals",
      "Seatback entertainment screen",
      "Standard USB-A power outlet"
    ]
  },
  economyFlex: {
    name: "Economy Flex",
    label: "Eco Flex",
    priceMultiplier: 1.18,
    baggage: "1 x 23kg check-in, 1 cabin bag (10kg)",
    refundPolicy: "Fully changeable, refund with $50 fee",
    seatSelection: "Free standard selection",
    features: [
      "Standard seat with advance preference",
      "Choice of hot meals & premium snacks",
      "Priority check-in option",
      "Earn 120% membership miles"
    ]
  },
  premiumEconomy: {
    name: "Premium Economy",
    label: "Premium",
    priceMultiplier: 1.45,
    baggage: "2 x 23kg check-in, 1 cabin bag (10kg)",
    refundPolicy: "Cancellations allowed with $50 fee",
    seatSelection: "Free standard selection",
    features: [
      "Extra wide seat with footrest (38\" legroom)",
      "Hot meals with premium beverage options",
      "Larger 13-inch entertainment console",
      "Priority check-in and boarding",
      "Dedicated power outlets & USB-C ports"
    ]
  },
  business: {
    name: "Business Class",
    label: "Business",
    priceMultiplier: 2.65,
    baggage: "2 x 32kg check-in, 2 cabin bags (total 15kg)",
    refundPolicy: "Fully refundable & changeable for free",
    seatSelection: "Free seat selection anytime",
    features: [
      "Fully flat-bed seat with luxury bedding",
      "Exclusive access to business lounges",
      "Fine multi-course dining & sommelier menu",
      "Priority fast-track security",
      "Noise-cancelling headphones & luxury amenity kit"
    ]
  },
  first: {
    name: "First Class Suite",
    label: "First Class",
    priceMultiplier: 4.5,
    baggage: "3 x 32kg check-in, 2 cabin bags (total 20kg)",
    refundPolicy: "Fully refundable & changeable for free",
    seatSelection: "Private suite selection",
    features: [
      "Private enclosed suite with sliding door",
      "VIP private terminal check-in & limousine transfer",
      "A la carte gourmet dining, Caviar & Champagne",
      "Pre-boarding lounge & shower spa access",
      "Premium sleep wear & designer luxury amenities"
    ]
  }
};

// Generates realistic mock flights between any selected codes
export function generateFlights(fromCode, toCode, dateStr) {
  const fromAirport = AIRPORTS.find(a => a.code === fromCode);
  const toAirport = AIRPORTS.find(a => a.code === toCode);
  
  if (!fromAirport || !toAirport) return [];

  // Generate a deterministic seed based on fromCode + toCode + date
  const seedString = `${fromCode}-${toCode}-${dateStr}`;
  let seed = 0;
  for (let i = 0; i < seedString.length; i++) {
    seed += seedString.charCodeAt(i);
  }
  
  // Custom pseudo-random generator
  const random = () => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  // Base price dynamically calculated based on "distance" (simulated via character difference)
  const codeDistance = Math.abs(fromCode.charCodeAt(0) - toCode.charCodeAt(0)) + 
                       Math.abs(fromCode.charCodeAt(1) - toCode.charCodeAt(1));
  const basePriceVal = 250 + (codeDistance * 12) + Math.floor(random() * 80);

  // Flight duration in hours and minutes
  const baseHours = 2 + Math.floor((codeDistance % 10) * 1.5);
  const baseMins = Math.floor(random() * 60);

  // Generate 4 distinct flights
  const flights = AIRLINES.map((airline, idx) => {
    const flightNo = `${airline.code}-${100 + idx + Math.floor(random() * 800)}`;
    
    // Add variations to durations and pricing
    const durationOffset = (idx - 1.5) * 45; // in minutes
    const totalMinutes = (baseHours * 60 + baseMins) + durationOffset;
    const finalHours = Math.max(1, Math.floor(totalMinutes / 60));
    const finalMins = Math.abs(totalMinutes % 60);
    const duration = `${finalHours}h ${finalMins}m`;

    const priceFactor = 0.85 + (idx * 0.12) + (random() * 0.1);
    const economyPrice = Math.floor(basePriceVal * priceFactor);

    // Departure hours
    const depHour = (7 + idx * 4 + Math.floor(random() * 3)) % 24;
    const depMin = [0, 15, 30, 45][Math.floor(random() * 4)];
    const depTime = `${depHour.toString().padStart(2, '0')}:${depMin.toString().padStart(2, '0')}`;

    // Arrival time calculation
    const arrTotalMins = depHour * 60 + depMin + totalMinutes;
    const arrHour = Math.floor(arrTotalMins / 60) % 24;
    const arrMin = arrTotalMins % 60;
    const arrTime = `${arrHour.toString().padStart(2, '0')}:${arrMin.toString().padStart(2, '0')}`;
    
    const isNextDay = arrTotalMins >= 24 * 60;

    // Layover generation for longer flights
    const stops = finalHours > 6 ? 1 : 0;
    let layovers = [];
    if (stops > 0) {
      const stopsAirports = AIRPORTS.filter(a => a.code !== fromCode && a.code !== toCode);
      const stopAirport = stopsAirports[Math.floor(random() * stopsAirports.length)].code;
      const stopDur = `${1 + Math.floor(random() * 2)}h ${[15, 30, 45][Math.floor(random() * 3)]}m`;
      layovers.push(`${stopAirport} (${stopDur})`);
    }

    return {
      id: `${flightNo}-${idx}-${dateStr.replace(/-/g, '')}`,
      airline: airline.name,
      airlineCode: airline.code,
      color: airline.color,
      bgColor: airline.bgColor,
      rating: airline.rating,
      flightNo,
      from: fromCode,
      fromCity: fromAirport.city,
      to: toCode,
      toCity: toAirport.city,
      departureTime: depTime,
      arrivalTime: arrTime,
      duration,
      stops,
      layovers,
      isNextDay,
      basePrice: economyPrice,
      classes: {
        economyLite: {
          ...CLASS_DETAILS.economyLite,
          price: Math.floor(economyPrice * CLASS_DETAILS.economyLite.priceMultiplier)
        },
        economy: {
          ...CLASS_DETAILS.economy,
          price: economyPrice
        },
        economyFlex: {
          ...CLASS_DETAILS.economyFlex,
          price: Math.floor(economyPrice * CLASS_DETAILS.economyFlex.priceMultiplier)
        },
        premiumEconomy: {
          ...CLASS_DETAILS.premiumEconomy,
          price: Math.floor(economyPrice * CLASS_DETAILS.premiumEconomy.priceMultiplier)
        },
        business: {
          ...CLASS_DETAILS.business,
          price: Math.floor(economyPrice * CLASS_DETAILS.business.priceMultiplier)
        },
        first: {
          ...CLASS_DETAILS.first,
          price: Math.floor(economyPrice * CLASS_DETAILS.first.priceMultiplier)
        }
      }
    };
  });

  return flights.sort((a, b) => a.basePrice - b.basePrice);
}
