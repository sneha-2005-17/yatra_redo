// Authentication functionality - Accepts any credentials
document.addEventListener("DOMContentLoaded", function () {
  initializeAuthForms();
  // Auto-fill demo data if forms are empty
  autoFillDemoData();
});

function initializeAuthForms() {
  // Login form handling
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  // Signup form handling
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", handleSignup);
  }

  // Password confirmation validation (optional for demo)
  const confirmPassword = document.getElementById("confirmPassword");
  if (confirmPassword) {
    confirmPassword.addEventListener("input", validatePasswordMatch);
  }
}

async function handleLogin(e) {
  e.preventDefault();

  try {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const rememberMe = document.getElementById("rememberMe")?.checked || false;

    // Basic validation
    if (!email) throw new Error("Email is required");
    if (!password) throw new Error("Password is required");
    if (!email.includes("@"))
      throw new Error("Please enter a valid email address");

    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin me-2"></i>Signing In...';
    submitBtn.disabled = true;

    // Attempt login
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password, rememberMe }),
    });

    const data = await response.json();

    if (data.success) {
      showNotification(`Welcome back! Redirecting...`, "success");
      localStorage.setItem("user", JSON.stringify(data.user));
      if (rememberMe) {
        localStorage.setItem("rememberMe", "true");
      }
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1000);
    } else {
      throw new Error(data.message || "Login failed");
    }
  } catch (error) {
    showNotification(
      error.message || "An error occurred during login",
      "error"
    );
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.innerHTML = '<i class="fas fa-sign-in-alt me-2"></i>Sign In';
      submitBtn.disabled = false;
    }
  }
}

async function handleSignup(e) {
  e.preventDefault();

  try {
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const terms = document.getElementById("terms").checked;

    // Basic validation
    if (!firstName) throw new Error("First name is required");
    if (!lastName) throw new Error("Last name is required");
    if (!email) throw new Error("Email is required");
    if (!email.includes("@"))
      throw new Error("Please enter a valid email address");
    if (!phone) throw new Error("Phone number is required");
    if (!password) throw new Error("Password is required");
    if (password.length < 6)
      throw new Error("Password must be at least 6 characters long");
    if (password !== confirmPassword) throw new Error("Passwords do not match");
    if (!terms) throw new Error("Please accept the terms and conditions");

    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';
    submitBtn.disabled = true;

    // Attempt signup
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: `${firstName} ${lastName}`,
        email,
        phone,
        password,
      }),
    });

    const data = await response.json();

    if (data.success) {
      showNotification(`Welcome to Yatra! Redirecting...`, "success");
      localStorage.setItem("user", JSON.stringify(data.user));
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1500);
    } else {
      throw new Error(data.message || "Signup failed");
    }
  } catch (error) {
    showNotification(
      error.message || "An error occurred during signup",
      "error"
    );
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.innerHTML =
        '<i class="fas fa-user-plus me-2"></i>Create Account';
      submitBtn.disabled = false;
    }
  }
}

// Demo login fallback (works completely offline)
function demoLogin(email, password, rememberMe) {
  const user = {
    id: Date.now(),
    name: email.split("@")[0] || "Traveler",
    email: email,
    avatar: getRandomAvatar(),
    memberSince: new Date().toISOString().split("T")[0],
  };

  showNotification(`Welcome back, ${user.name}! (Demo Mode)`, "success");

  // Store user data
  localStorage.setItem("user", JSON.stringify(user));
  if (rememberMe) {
    localStorage.setItem("rememberMe", "true");
  }

  // Redirect to dashboard
  setTimeout(() => {
    window.location.href = "/dashboard";
  }, 1000);
}

// Demo signup fallback (works completely offline)
function demoSignup(firstName, lastName, email, phone, password) {
  const user = {
    id: Date.now(),
    name: `${firstName} ${lastName}`,
    email: email,
    phone: phone || "+91 XXXXXXXXXX",
    avatar: getRandomAvatar(),
    memberSince: new Date().toISOString().split("T")[0],
  };

  showNotification(`Welcome to Yatra, ${user.name}! (Demo Mode)`, "success");

  // Store user data
  localStorage.setItem("user", JSON.stringify(user));

  // Redirect to dashboard
  setTimeout(() => {
    window.location.href = "/dashboard";
  }, 1500);
}

// Helper function to get random avatar
function getRandomAvatar() {
  const avatars = ["👨", "👩", "👨‍💼", "👩‍💼", "👨‍🎓", "👩‍🎓", "👨‍🚀", "👩‍🚀", "🧑‍💻"];
  return avatars[Math.floor(Math.random() * avatars.length)];
}

// Auto-fill demo data if forms are empty
function autoFillDemoData() {
  // Only fill if fields are empty
  const emailField = document.getElementById("email");
  const passwordField = document.getElementById("password");

  if (emailField && !emailField.value) {
    emailField.value = "traveler@example.com";
  }
  if (passwordField && !passwordField.value) {
    passwordField.value = "password";
  }
}

// Fill random demo data for signup
function fillDemoData() {
  const firstNames = [
    "John",
    "Jane",
    "Mike",
    "Sarah",
    "Alex",
    "Emma",
    "Raj",
    "Priya",
  ];
  const lastNames = [
    "Smith",
    "Johnson",
    "Williams",
    "Brown",
    "Jones",
    "Garcia",
    "Kumar",
    "Sharma",
  ];
  const domains = ["gmail.com", "yahoo.com", "outlook.com", "example.com"];

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const domain = domains[Math.floor(Math.random() * domains.length)];
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;

  document.getElementById("firstName").value = firstName;
  document.getElementById("lastName").value = lastName;
  document.getElementById("email").value = email;
  document.getElementById("phone").value =
    "+91 " + Math.floor(9000000000 + Math.random() * 1000000000);
  document.getElementById("password").value = "demo123";
  document.getElementById("confirmPassword").value = "demo123";

  showNotification(
    'Demo data filled! Click "Create Account" to continue.',
    "info"
  );
}

// Optional password match validation (not enforced in demo)
function validatePasswordMatch() {
  const password = document.getElementById("password");
  const confirmPassword = document.getElementById("confirmPassword");

  if (confirmPassword.value && password.value !== confirmPassword.value) {
    confirmPassword.classList.add("is-invalid");
  } else {
    confirmPassword.classList.remove("is-invalid");
  }
}

function showNotification(message, type = "info") {
  // Remove existing notifications
  const existingAlert = document.querySelector(".alert-dismissible");
  if (existingAlert) {
    existingAlert.remove();
  }

  const alertClass =
    {
      success: "alert-success",
      error: "alert-danger",
      info: "alert-info",
      warning: "alert-warning",
    }[type] || "alert-info";

  const alertHtml = `
        <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

  // Insert at the top of the form
  const form = document.querySelector("form");
  if (form) {
    form.insertAdjacentHTML("beforebegin", alertHtml);
  }

  // Auto remove after 5 seconds
  setTimeout(() => {
    const alert = document.querySelector(".alert-dismissible");
    if (alert) {
      alert.remove();
    }
  }, 5000);
}


// Make functions available globally
window.fillDemoData = fillDemoData;
window.validatePasswordMatch = validatePasswordMatch;
