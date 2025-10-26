const express = require("express");
const router = express.Router();

// --- Flights ---
const flights = [
  {
    id: 1,
    airline: "IndiGo",
    flight: "6E-123",
    departure: "06:00",
    arrival: "08:30",
    duration: "2h 30m",
    price: 4999,
    stops: "Non-stop",
    from: "DEL",
    to: "GOI",
  },
  {
    id: 2,
    airline: "SpiceJet",
    flight: "SG-456",
    departure: "09:15",
    arrival: "11:45",
    duration: "2h 30m",
    price: 4599,
    stops: "Non-stop",
    from: "DEL",
    to: "GOI",
  },
  {
    id: 3,
    airline: "Air India",
    flight: "AI-789",
    departure: "14:20",
    arrival: "16:50",
    duration: "2h 30m",
    price: 5499,
    stops: "Non-stop",
    from: "DEL",
    to: "GOI",
  },
  {
    id: 4,
    airline: "IndiGo",
    flight: "6E-234",
    departure: "18:30",
    arrival: "21:00",
    duration: "2h 30m",
    price: 4799,
    stops: "Non-stop",
    from: "DEL",
    to: "GOI",
  },
  {
    id: 5,
    airline: "SpiceJet",
    flight: "SG-567",
    departure: "21:45",
    arrival: "00:15+1",
    duration: "2h 30m",
    price: 4299,
    stops: "Non-stop",
    from: "DEL",
    to: "GOI",
  },
];

// GET /api/flights/search
router.get("/flights/search", (req, res) => {
  const { from, to, date, passengers } = req.query;
  let filteredFlights = flights.filter(
    (flight) => (!from || flight.from === from) && (!to || flight.to === to)
  );
  res.json({
    success: true,
    data: filteredFlights,
    count: filteredFlights.length,
  });
});

// POST /api/flights/book
router.post("/flights/book", (req, res) => {
  const { flightId, passengers, contactInfo } = req.body;
  const flight = flights.find((f) => f.id === parseInt(flightId));
  if (!flight)
    return res.status(404).json({ success: false, error: "Flight not found" });
  const bookingId =
    "YTR" + Math.random().toString(36).substr(2, 9).toUpperCase();
  res.json({
    success: true,
    data: {
      bookingId,
      flight,
      passengers,
      totalAmount: flight.price * (passengers || 1),
      status: "confirmed",
    },
  });
});

// GET /api/flights/cities
router.get("/flights/cities", (req, res) => {
  const cities = [
    { code: "DEL", name: "Delhi", country: "India" },
    { code: "BOM", name: "Mumbai", country: "India" },
    { code: "BLR", name: "Bangalore", country: "India" },
    { code: "GOI", name: "Goa", country: "India" },
    { code: "CCU", name: "Kolkata", country: "India" },
  ];
  res.json({ success: true, data: cities });
});

// --- Buses, Trains, Cars ---
const buses = [
  {
    id: 1,
    operator: "RedBus Express",
    departure: "06:00",
    arrival: "12:00",
    duration: "6h",
    price: 599,
    seats: 25,
    type: "AC Sleeper",
    from: "Bangalore",
    to: "Chennai",
  },
  {
    id: 2,
    operator: "Comfort Travels",
    departure: "22:30",
    arrival: "06:30+1",
    duration: "8h",
    price: 799,
    seats: 18,
    type: "Volvo AC",
    from: "Mumbai",
    to: "Pune",
  },
  {
    id: 3,
    operator: "Highway King",
    departure: "14:15",
    arrival: "20:45",
    duration: "6h 30m",
    price: 649,
    seats: 32,
    type: "Semi Sleeper",
    from: "Delhi",
    to: "Jaipur",
  },
];

const trains = [
  {
    id: 1,
    name: "Rajdhani Express",
    number: "12951",
    departure: "16:55",
    arrival: "08:35+1",
    duration: "15h 40m",
    price: 2299,
    class: "AC 3-Tier",
    from: "New Delhi",
    to: "Mumbai",
  },
  {
    id: 2,
    name: "Shatabdi Express",
    number: "12002",
    departure: "06:00",
    arrival: "14:05",
    duration: "8h 05m",
    price: 1850,
    class: "AC Chair Car",
    from: "New Delhi",
    to: "Bhopal",
  },
  {
    id: 3,
    name: "Duronto Express",
    number: "12259",
    departure: "21:50",
    arrival: "12:25+1",
    duration: "14h 35m",
    price: 1999,
    class: "AC 3-Tier",
    from: "Sealdah",
    to: "New Delhi",
  },
];

const cars = [
  {
    id: 1,
    model: "Maruti Swift",
    type: "Hatchback",
    fuel: "Petrol",
    seats: 4,
    price: 2999,
    features: ["AC", "Music System", "GPS"],
    transmission: "Manual",
  },
  {
    id: 2,
    model: "Hyundai Creta",
    type: "SUV",
    fuel: "Diesel",
    seats: 5,
    price: 4999,
    features: ["AC", "Sunroof", "GPS", "Bluetooth"],
    transmission: "Automatic",
  },
  {
    id: 3,
    model: "Toyota Innova",
    type: "MPV",
    fuel: "Diesel",
    seats: 7,
    price: 5999,
    features: ["AC", "Music System", "GPS", "Power Steering"],
    transmission: "Manual",
  },
  {
    id: 4,
    model: "Honda City",
    type: "Sedan",
    fuel: "Petrol",
    seats: 4,
    price: 3999,
    features: ["AC", "Music System", "GPS", "Airbags"],
    transmission: "Automatic",
  },
];

// GET /api/transport/buses/search
router.get("/transport/buses/search", (req, res) => {
  const { from, to, date } = req.query;
  let filteredBuses = buses.filter(
    (bus) =>
      (!from || bus.from.toLowerCase().includes(from.toLowerCase())) &&
      (!to || bus.to.toLowerCase().includes(to.toLowerCase()))
  );
  res.json({ success: true, data: filteredBuses, count: filteredBuses.length });
});

// GET /api/transport/trains/search
router.get("/transport/trains/search", (req, res) => {
  const { from, to, date } = req.query;
  let filteredTrains = trains.filter(
    (train) =>
      (!from || train.from.toLowerCase().includes(from.toLowerCase())) &&
      (!to || train.to.toLowerCase().includes(to.toLowerCase()))
  );
  res.json({
    success: true,
    data: filteredTrains,
    count: filteredTrains.length,
  });
});

// GET /api/transport/cars/search
router.get("/transport/cars/search", (req, res) => {
  const { location, pickupDate, returnDate, type } = req.query;
  let filteredCars = cars;
  if (type && type !== "all")
    filteredCars = cars.filter(
      (car) => car.type.toLowerCase() === type.toLowerCase()
    );
  res.json({ success: true, data: filteredCars, count: filteredCars.length });
});

// POST /api/transport/book
router.post("/transport/book", (req, res) => {
  const { type, itemId, passengers, contactInfo } = req.body;
  let item;
  let bookingPrefix;
  switch (type) {
    case "bus":
      item = buses.find((b) => b.id === parseInt(itemId));
      bookingPrefix = "BUS";
      break;
    case "train":
      item = trains.find((t) => t.id === parseInt(itemId));
      bookingPrefix = "TRN";
      break;
    case "car":
      item = cars.find((c) => c.id === parseInt(itemId));
      bookingPrefix = "CAR";
      break;
    default:
      return res
        .status(400)
        .json({ success: false, error: "Invalid transport type" });
  }
  if (!item)
    return res.status(404).json({ success: false, error: `${type} not found` });
  const bookingId =
    bookingPrefix + Math.random().toString(36).substr(2, 8).toUpperCase();
  res.json({
    success: true,
    data: {
      bookingId,
      item,
      type,
      passengers,
      totalAmount: item.price * (passengers || 1),
      status: "confirmed",
    },
  });
});

module.exports = router;
