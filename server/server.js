require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
// Render sits behind a reverse proxy; trust its forwarded IP for rate limiting.
app.set("trust proxy", 1);

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart_waste_management";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";
const JWT_SECRET = process.env.JWT_SECRET || "";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// Always allow local development and the Netlify frontend, plus any extra
// comma-separated origins supplied through CLIENT_ORIGIN.
const allowedOrigins = Array.from(
  new Set([
    "http://localhost:3000",
    "https://main--capstone-project-1-9z2x.netlify.app",
    ...CLIENT_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  ])
);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (e.g. local tools) and configured origins.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  })
);

app.use(express.json({ limit: "10kb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." },
});
app.use("/api", apiLimiter);

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function getJwtSecret() {
  if (!JWT_SECRET) {
    const err = new Error("JWT_SECRET is not configured on the server.");
    err.statusCode = 503;
    throw err;
  }
  return JWT_SECRET;
}

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function safeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function authenticate(req, res, next) {
  try {
    const header = req.header("Authorization") || "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Authentication required." });
    }

    let payload;
    try {
      payload = jwt.verify(token, getJwtSecret());
    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired session." });
    }

    const user = await User.findById(payload.sub).select("name email role");
    if (!user) {
      return res.status(401).json({ message: "Invalid or expired session." });
    }

    req.user = user;
    return next();
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      message: error.statusCode === 503 ? error.message : "Authentication failed.",
    });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  return next();
}

// User schema: MongoDB collection is "users"
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

// Waste report schema: MongoDB collection is "wastereports"
const wasteReportSchema = new mongoose.Schema(
  {
    area: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    landmark: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      minlength: 10,
      maxlength: 1000,
    },
    wasteType: {
      type: String,
      required: true,
      enum: ["Household", "Plastic", "Construction", "Other"],
    },
    status: {
      type: String,
      enum: ["Reported", "In Progress", "Collected"],
      default: "Reported",
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
const WasteReport = mongoose.model("WasteReport", wasteReportSchema);

function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (password.length > 72) {
    return "Password must be 72 characters or fewer.";
  }
  return "";
}

async function ensureAdminFromEnv() {
  const adminEmail = cleanText(process.env.ADMIN_EMAIL || "", 120).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const adminName = cleanText(process.env.ADMIN_NAME || "Administrator", 80) || "Administrator";

  if (!adminEmail && !adminPassword) return;
  if (!adminEmail || !adminPassword) {
    console.warn(
      "Admin bootstrap skipped: set both ADMIN_EMAIL and ADMIN_PASSWORD to create/update an admin account."
    );
    return;
  }
  if (!isValidEmail(adminEmail)) {
    console.warn("Admin bootstrap skipped: ADMIN_EMAIL is not a valid email.");
    return;
  }
  const passwordError = validatePassword(adminPassword);
  if (passwordError) {
    console.warn(`Admin bootstrap skipped: ${passwordError}`);
    return;
  }

  let user = await User.findOne({ email: adminEmail }).select("+passwordHash name email role");
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  if (!user) {
    await User.create({
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "admin",
    });
    console.log(`Admin account created for ${adminEmail}.`);
    return;
  }

  let changed = false;
  if (user.role !== "admin") {
    user.role = "admin";
    changed = true;
  }
  if (!user.name && adminName) {
    user.name = adminName;
    changed = true;
  }
  // Update password when env-provided admin credentials are present so the operator can recover access.
  user.passwordHash = passwordHash;
  changed = true;

  if (changed) {
    await user.save();
    console.log(`Admin account ensured for ${adminEmail}.`);
  }
}

// Check that the server is running
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "Smart Waste Management API" });
});

// Deployment diagnostic (no secrets): confirms DB, JWT, and CORS state on Render.
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Smart Waste Management API",
    dbConnected: mongoose.connection.readyState === 1,
    jwtConfigured: Boolean(JWT_SECRET),
    allowedOrigins,
  });
});

// Register a normal user account.
app.post("/api/auth/register", async (req, res) => {
  try {
    const name = cleanText(req.body.name, 80);
    const email = cleanText(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "A valid email is required." });
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const existing = await User.findOne({ email }).select("+passwordHash name email role");
    if (existing) {
      // Preserve legacy records created before authentication existed: allow setting a password once.
      if (!existing.passwordHash) {
        existing.name = name;
        existing.passwordHash = await bcrypt.hash(password, 10);
        if (!existing.role) existing.role = "user";
        await existing.save();
        const token = signToken(existing);
        return res.status(200).json({
          message: "Account set up successfully.",
          token,
          user: safeUser(existing),
        });
      }
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: "user", // Public registration always creates a normal user.
    });

    const token = signToken(user);
    return res.status(201).json({
      message: "Registration successful.",
      token,
      user: safeUser(user),
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    if (error && error.statusCode === 503) {
      return res.status(503).json({ message: error.message });
    }
    console.error("Registration error:", error && error.message ? error.message : error);
    return res.status(500).json({ message: "Could not register user." });
  }
});

// Log in and receive a JWT.
app.post("/api/auth/login", async (req, res) => {
  try {
    const email = cleanText(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "A valid email is required." });
    }

    const user = await User.findOne({ email }).select("+passwordHash name email role");
    if (!user || !user.passwordHash) {
      // Generic message avoids leaking whether the account exists / is legacy.
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signToken(user);
    return res.json({
      message: "Login successful.",
      token,
      user: safeUser(user),
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 503) {
      return res.status(status).json({ message: error.message });
    }
    console.error("Login error:", error && error.message ? error.message : error);
    return res.status(status).json({ message: "Could not log in." });
  }
});

// Get the currently logged-in user.
app.get("/api/auth/me", authenticate, async (req, res) => {
  res.json({ user: safeUser(req.user) });
});

// Legacy-friendly endpoint: create a user record is not exposed publicly anymore.
// Admin can view users.
app.get("/api/users", authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select("name email role createdAt");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Could not load users." });
  }
});

// Create a report for the logged-in user.
app.post("/api/reports", authenticate, async (req, res) => {
  try {
    const area = cleanText(req.body.area, 120);
    const landmark = cleanText(req.body.landmark, 120);
    const description = cleanText(req.body.description, 1000);
    const wasteType = cleanText(req.body.wasteType, 40);

    const allowedWasteTypes = ["Household", "Plastic", "Construction", "Other"];

    if (!area || !landmark || !description || !wasteType) {
      return res.status(400).json({ message: "All report fields are required." });
    }
    if (description.length < 10) {
      return res
        .status(400)
        .json({ message: "Description must be at least 10 characters." });
    }
    if (!allowedWasteTypes.includes(wasteType)) {
      return res.status(400).json({ message: "Invalid waste type." });
    }

    const report = await WasteReport.create({
      area,
      landmark,
      description,
      wasteType,
      reportedBy: req.user._id,
    });

    const populated = await WasteReport.findById(report._id).populate(
      "reportedBy",
      "name email"
    );

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: "Could not create report." });
  }
});

// View all reports (admin only)
app.get("/api/reports", authenticate, requireAdmin, async (req, res) => {
  try {
    const reports = await WasteReport.find()
      .populate("reportedBy", "name email")
      .sort({ date: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: "Could not load reports." });
  }
});

// View reports for the logged-in user.
app.get("/api/reports/mine", authenticate, async (req, res) => {
  try {
    const reports = await WasteReport.find({ reportedBy: req.user._id })
      .populate("reportedBy", "name email")
      .sort({ date: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: "Could not load reports." });
  }
});

// View one report by its ID (owner or admin)
app.get("/api/reports/:id", authenticate, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const report = await WasteReport.findById(req.params.id).populate(
      "reportedBy",
      "name email"
    );

    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    const isOwner = report.reportedBy && report.reportedBy._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "You do not have access to this report." });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: "Could not load report." });
  }
});

// Edit a report while its status is Reported (owner only)
app.put("/api/reports/:id", authenticate, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const report = await WasteReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    const isOwner = report.reportedBy.toString() === req.user._id.toString();
    if (!isOwner) {
      return res.status(403).json({ message: "You can only edit your own reports." });
    }

    if (report.status !== "Reported") {
      return res.status(400).json({
        message: "Only reports with Reported status can be edited.",
      });
    }

    const allowedWasteTypes = ["Household", "Plastic", "Construction", "Other"];
    const area = req.body.area !== undefined ? cleanText(req.body.area, 120) : undefined;
    const landmark =
      req.body.landmark !== undefined ? cleanText(req.body.landmark, 120) : undefined;
    const description =
      req.body.description !== undefined ? cleanText(req.body.description, 1000) : undefined;
    const wasteType =
      req.body.wasteType !== undefined ? cleanText(req.body.wasteType, 40) : undefined;

    if (area !== undefined) {
      if (!area) return res.status(400).json({ message: "Area cannot be empty." });
      report.area = area;
    }
    if (landmark !== undefined) {
      if (!landmark) return res.status(400).json({ message: "Landmark cannot be empty." });
      report.landmark = landmark;
    }
    if (description !== undefined) {
      if (description.length < 10) {
        return res
          .status(400)
          .json({ message: "Description must be at least 10 characters." });
      }
      report.description = description;
    }
    if (wasteType !== undefined) {
      if (!allowedWasteTypes.includes(wasteType)) {
        return res.status(400).json({ message: "Invalid waste type." });
      }
      report.wasteType = wasteType;
    }

    await report.save();
    const populated = await WasteReport.findById(report._id).populate(
      "reportedBy",
      "name email"
    );
    res.json(populated);
  } catch (error) {
    res.status(400).json({ message: "Could not update report." });
  }
});

// Update a report's status (admin only)
app.patch("/api/reports/:id/status", authenticate, requireAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const status = cleanText(req.body.status, 40);
    const allowedStatuses = ["Reported", "In Progress", "Collected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid report status." });
    }

    const report = await WasteReport.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate("reportedBy", "name email");

    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    res.json(report);
  } catch (error) {
    res.status(400).json({ message: "Could not update report status." });
  }
});

// Delete a report (owner can delete own Reported report; admin can delete any)
app.delete("/api/reports/:id", authenticate, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const report = await WasteReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    const isOwner = report.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (isAdmin) {
      await report.deleteOne();
      return res.json({ message: "Report deleted successfully." });
    }

    if (!isOwner) {
      return res.status(403).json({ message: "You can only delete your own reports." });
    }

    if (report.status !== "Reported") {
      return res.status(400).json({
        message: "Only reports with Reported status can be deleted.",
      });
    }

    await report.deleteOne();
    return res.json({ message: "Report deleted successfully." });
  } catch (error) {
    res.status(400).json({ message: "Could not delete report." });
  }
});

app.use((err, req, res, next) => {
  if (err && err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed." });
  }
  return res.status(500).json({ message: "Unexpected server error." });
});

if (!process.env.MONGO_URI && process.env.RENDER === "true") {
  console.error(
    "MONGO_URI is required on Render. Set it to your MongoDB Atlas SRV connection string."
  );
}
if (!JWT_SECRET) {
  console.warn("JWT_SECRET is not set; login and registration will fail until it is configured.");
}

// Connect to MongoDB, then start the server
mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB");
    await ensureAdminFromEnv();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });
