const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const pool = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const protectedRoutes = require("./routes/protectedRoutes");
const patientRoutes = require("./routes/patientRoutes");
const scanRoutes = require("./routes/scanRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const reportRoutes = require("./routes/reportRoutes");


dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;


// ===============================
// Middleware
// ===============================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/scans", scanRoutes);
app.use("/api", protectedRoutes);
app.use(
  "/api/dashboard",
  dashboardRoutes
);

app.use("/api/reports", reportRoutes);






// ===============================
// Test Route
// ===============================

app.get("/", (req, res) => {

  res.json({
    success: true,
    message: "Medical AI Backend is running!",
  });

});


// ===============================
// Database Test
// ===============================

app.get("/api/test-db", async (req, res) => {

  try {

    const result = await pool.query("SELECT NOW()");

    res.json({
      success: true,
      message: "Database connected successfully!",
      time: result.rows[0].now,
    });

  } catch (error) {

    console.error("Database connection error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed!",
    });

  }

});


// ===============================
// Start Server
// ===============================

app.listen(PORT, () => {

  console.log(
    `Medical AI Backend running on http://localhost:${PORT}`
  );

});