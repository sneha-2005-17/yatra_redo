const express = require("express");
const router = express.Router();

// Home page
router.get("/", (req, res) => {
  res.render("index", {
    title: "Yatra - Your Journey Begins Here",
    page: "home",
  });
});

// Flights page
router.get("/flights", (req, res) => {
  res.render("flights", {
    title: "Flight Booking - Yatra",
    page: "flights",
  });
});

// Hotels page
router.get("/hotels", (req, res) => {
  res.render("hotels", {
    title: "Hotel Booking - Yatra",
    page: "hotels",
  });
});

// Trains page
router.get("/trains", (req, res) => {
  res.render("trains", {
    title: "Train Booking - Yatra",
    page: "trains",
  });
});

// Buses page
router.get("/buses", (req, res) => {
  res.render("buses", {
    title: "Bus Booking - Yatra",
    page: "buses",
  });
});

// Cars page
router.get("/cars", (req, res) => {
  res.render("cars", {
    title: "Car Rental - Yatra",
    page: "cars",
  });
});

// Destination page
router.get("/destination/:name?", (req, res) => {
  const destinationName = req.params.name || req.query.destination || "goa";
  res.render("destination", {
    title: `${
      destinationName.charAt(0).toUpperCase() + destinationName.slice(1)
    } - Destination Details - Yatra`,
    page: "destination",
    destinationName: destinationName,
  });
});

// Help page
router.get("/help", (req, res) => {
  res.render("help", {
    title: "Help & Support - Yatra",
    page: "help",
  });
});

// Location pages
router.get("/location-goa", (req, res) => {
  res.render("location-goa", {
    title: "Goa - Destination Details - Yatra",
    page: "location",
  });
});

router.get("/location-munnar", (req, res) => {
  res.render("location-munnar", {
    title: "Munnar - Destination Details - Yatra",
    page: "location",
  });
});

router.get("/location-delhi", (req, res) => {
  res.render("location-delhi", {
    title: "Delhi - Destination Details - Yatra",
    page: "location",
  });
});

// Explore page
router.get("/explore", (req, res) => {
  res.render("explore", {
    title: "Explore Destinations - Yatra",
    page: "explore",
  });
});

// Transport page
router.get("/transport", (req, res) => {
  res.render("transport", {
    title: "Transport Booking - Yatra",
    page: "transport",
  });
});

// Rentals page
router.get("/rentals", (req, res) => {
  res.render("rentals", {
    title: "Car & Bike Rentals - Yatra",
    page: "rentals",
  });
});

module.exports = router;
