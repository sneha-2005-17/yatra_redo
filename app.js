//- file: app.js (Final Version)
var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var session = require("express-session");
var mongoose = require("mongoose");
var bcrypt = require("bcryptjs");

var app = express();

// In-memory stores (replace with DB in production)
const users = [];
const helpdeskTickets = [];
const reviewsStore = [];

// Seed a demo user for immediate login without signup
try {
  const demoEmail = "demo@example.com";
  if (!users.find((u) => u.email === demoEmail)) {
    users.push({
      id: Date.now(),
      name: "Demo User",
      email: demoEmail,
      phone: "+91 9999999999",
      passwordHash: bcrypt.hashSync("password", 10),
      memberSince: new Date().toISOString().split("T")[0],
      avatar: "👤",
    });
  }
} catch (_) {}

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "jade");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "yatra_secret",
    resave: false,
    saveUninitialized: true,
  })
);

// Serve static files (CSS, JS, images) from the 'public' directory
app.use(express.static(path.join(__dirname, "public")));

// Shared locals for all views (must be before any route rendering)
app.use(function (req, res, next) {
  res.locals.error = null;
  res.locals.isAuthenticated = !!(req.session && req.session.userId);
  next();
});

// Optional MongoDB connection (API will fallback to mock data if not connected)
if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .catch(() => {
      /* ignore connection error; routes may fallback */
    });
}

// --- FINAL CUSTOM ROUTES ---

// Auth required function
function authRequired(req, res, next) {
  if (req.session && req.session.userId) return next();
  return res.redirect("/login?error=" + encodeURIComponent("Please login to continue"));
}

// Global auth gate for all GET page requests (allow only auth pages and static assets when not logged in)
app.use((req, res, next) => {
  try {
    if (req.method !== 'GET') return next();
    const allowedPrefixes = [
      '/login',
      '/signup',
      '/api/auth/login',
      '/api/auth/signup',
      // allow all API routes to pass (front-end pages are already protected)
      '/api',
      '/images', '/img', '/css', '/styles', '/stylesheets', '/js', '/javascripts', '/favicon.ico'
    ];
    const isAllowed = allowedPrefixes.some((p) => req.path.startsWith(p));
    if (!req.session || !req.session.userId) {
      if (!isAllowed) return res.redirect('/login');
    }
    return next();
  } catch (_) {
    return next();
  }
});

// 1. Home route: require login, otherwise go to /login first
app.get("/", (req, res) => {
  if (req.session && req.session.userId) {
    return res.render("dashboard", { title: "Home - Yatra" });
  }
  return res.redirect("/login");
});

// 2. Main Navigation Pages
app.get("/explore", authRequired, (req, res) => {
  res.render("explore", { title: "Explore Destinations" });
});
// The remaining required navigation pages
app.get("/transport", authRequired, (req, res) => {
  res.render("transport", { title: "Transport Booking" });
});
app.get("/hotels", authRequired, (req, res) => {
  res.render("hotels", { title: "Hotels & Rooms" });
});
app.get("/rentals", authRequired, (req, res) => {
  res.render("rentals", { title: "Holiday Rentals" }); // Updated title for consistency
});
app.get("/reviews", authRequired, (req, res) => {
  res.render("reviews", { title: "Traveler Reviews" });
});
app.get("/helpdesk", authRequired, (req, res) => {
  res.render("helpdesk", { title: "Helpdesk" }); // Simplified title
});
app.get("/about", authRequired, (req, res) => {
  res.render("about", { title: "About Yatra" }); // Simplified title
});

// Book Services hub
app.get("/book-services", authRequired, (req, res) => {
  res.render("book-services", { title: "Book Services" });
});

app.get("/profile", authRequired, (req, res) => {
  res.render("profile", { title: "User Profile" });
});


// 3. Authentication Routes
app.get("/login", (req, res) => {
  res.render("login", {
    title: "Login - Yatra",
    error: req.query.error || null,
    user: null,
  });
});

app.get("/signup", (req, res) => {
  res.render("signup", {
    title: "Sign Up - Yatra",
    error: req.query.error || null,
    user: null,
  });
});

app.get("/dashboard", authRequired, (req, res) => {
  res.render("dashboard", { title: "Yatra Dashboard" });
});

// Secure authentication endpoints
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.json({ success: false, message: "Missing required fields" });
    }
    if (!email.includes("@")) {
      return res.json({ success: false, message: "Invalid email" });
    }
    if (password.length < 6) {
      return res.json({ success: false, message: "Password too short" });
    }
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.json({ success: false, message: "Email already registered" });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = {
      id: Date.now(),
      name,
      email,
      phone: phone || "",
      passwordHash: hash,
      memberSince: new Date().toISOString().split("T")[0],
      avatar: getRandomAvatar(),
    };
    users.push(user);
    if (req.session) {
      req.session.userId = user.id;
    }
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, memberSince: user.memberSince, avatar: user.avatar } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Signup error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({ success: false, message: "Please enter both email and password" });
    }
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.json({ success: false, message: "Invalid email or password" });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.json({ success: false, message: "Invalid email or password" });
    }
    if (req.session) {
      req.session.userId = user.id;
    }
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, memberSince: user.memberSince, avatar: user.avatar } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Login error" });
  }
});

// HTML form handlers for robustness (fallback when JS disabled)
app.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, confirmPassword, name } = req.body;
    const fullName = name || `${firstName || ""} ${lastName || ""}`.trim();
    if (!fullName || !email || !password) {
      return res.redirect("/signup?error=" + encodeURIComponent("Please fill all required fields"));
    }
    if (!email.includes("@")) {
      return res.redirect("/signup?error=" + encodeURIComponent("Invalid email"));
    }
    if (password.length < 6) {
      return res.redirect("/signup?error=" + encodeURIComponent("Password must be at least 6 characters"));
    }
    if (confirmPassword && password !== confirmPassword) {
      return res.redirect("/signup?error=" + encodeURIComponent("Passwords do not match"));
    }
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.redirect("/signup?error=" + encodeURIComponent("Email already registered"));
    }
    const hash = await bcrypt.hash(password, 10);
    const user = {
      id: Date.now(),
      name: fullName,
      email,
      phone: phone || "",
      passwordHash: hash,
      memberSince: new Date().toISOString().split("T")[0],
      avatar: getRandomAvatar(),
    };
    users.push(user);
    req.session.userId = user.id;
    return res.redirect("/");
  } catch (e) {
    return res.redirect("/signup?error=" + encodeURIComponent("Signup error"));
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.redirect("/login?error=" + encodeURIComponent("Please enter both email and password"));
    }
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.redirect("/login?error=" + encodeURIComponent("Invalid email or password"));
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.redirect("/login?error=" + encodeURIComponent("Invalid email or password"));
    }
    req.session.userId = user.id;
    return res.redirect("/");
  } catch (e) {
    return res.redirect("/login?error=" + encodeURIComponent("Login error"));
  }
});

app.get("/logout", (req, res) => {
  if (req.session) {
    req.session.destroy(() => {
      res.redirect("/login");
    });
  } else {
    res.redirect("/login");
  }
});


// Reviews submission (basic working)
app.post("/reviews", (req, res) => {
  try {
    const { name, rating, visitDate, review } = req.body;
    const item = {
      name: name || "Anonymous",
      rating: parseInt(rating || 5),
      date: visitDate || new Date().toISOString().slice(0, 10),
      text: review || "",
    };
    reviewsStore.push(item);
    res.redirect("/reviews");
  } catch (e) {
    res.redirect("/reviews");
  }
});

// Helpdesk submission (basic working)
app.post("/helpdesk", (req, res) => {
  try {
    const { name, email, message } = req.body;
    helpdeskTickets.push({
      id: Date.now(),
      name: name || "Guest",
      email: email || "",
      message: message || "",
      createdAt: new Date().toISOString(),
    });
    res.redirect("/helpdesk");
  } catch (e) {
    res.redirect("/helpdesk");
  }
});

// Mount API routers
var apiTransportRouter = require("./app_server/routes/api_transport");
var apiHotelsRouter = require("./app_server/routes/api_hotels");
app.use("/api", apiTransportRouter);
app.use("/api", apiHotelsRouter);

// Helper function to generate random avatars
function getRandomAvatar() {
  const avatars = [
    "👨",
    "👩",
    "👨‍💼",
    "👩‍💼",
    "👨‍🎓",
    "👩‍🎓",
    "👨‍🚀",
    "👩‍🚀",
    "🧑‍💻",
    "🧑‍🎨",
    "🧑‍🍳",
    "🧑‍🌾",
    "🦸",
    "🦸‍♀️",
    "🧙",
    "🧙‍♀️",
  ];
  return avatars[Math.floor(Math.random() * avatars.length)];
}

// 4. Destination Detail Page Routes
// These routes use the same detail template but inject different titles

app.get("/destinations/tajmahal", (req, res) => {
  res.render("location-tajmahal", {
    title: "Destination: Taj Mahal",
  });
});

app.get("/destinations/munnar", (req, res) => {
  res.render("location-munnar", {
    title: "Destination: Munnar, Kerala",
  });
});

app.get("/destinations/charminar", (req, res) => {
  res.render("location-charminar", {
    title: "Destination: Charminar, Hyderabad",
  });
});

app.get("/destinations/goa", (req, res) => {
  res.render("location-tajmahal", {
    title: "Destination: Goa Beaches",
  });
});

// Location pages for explore
app.get("/location-goa", authRequired, (req, res) => {
  res.render("location-goa", {
    title: "Goa - Beach Paradise - Yatra",
  });
});

app.get("/location-munnar", authRequired, (req, res) => {
  res.render("location-munnar", {
    title: "Munnar - Hill Station - Yatra",
  });
});

app.get("/location-delhi", authRequired, (req, res) => {
  res.render("location-delhi", {
    title: "Delhi - Historic Capital - Yatra",
  });
});

app.get("/location-jaipur", authRequired, (req, res) => {
  res.render("location-jaipur", {
    title: "Jaipur - Pink City - Yatra",
  });
});

app.get("/location-kerala-backwaters", authRequired, (req, res) => {
  res.render("location-kerala-backwaters", {
    title: "Kerala Backwaters - Yatra",
  });
});

app.get("/location-manali", authRequired, (req, res) => {
  res.render("location-manali", {
    title: "Manali - Mountain Adventure - Yatra",
  });
});



// --- END CUSTOM ROUTES ---

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // Get environment
  const isDev = req.app.get("env") === "development";

  // Set status code
  const statusCode = err.status || 500;

  // Create error object with safe data
  const errorData = {
    status: statusCode,
    message: isDev ? err.message : "Something went wrong",
    stack: isDev ? err.stack : null,
  };

  // set locals for view
  res.locals.message = errorData.message;
  res.locals.error = errorData;
  res.locals.title = `Error ${statusCode} - Yatra`;

  // render the error page
  res.status(statusCode);
  res.render("error", {
    title: `Error ${statusCode} - Yatra`,
    error: errorData,
    message: errorData.message,
    process: {
      env: {
        NODE_ENV: process.env.NODE_ENV || "development",
      },
    },
  });
});

module.exports = app;
