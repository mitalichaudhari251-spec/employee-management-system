const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth");
const employeeRoutes = require("./routes/employees");
const attendanceRoutes = require("./routes/attendance");
const taskRoutes = require("./routes/tasks");
const payrollRoutes = require("./routes/payroll");
const dashboardRoutes = require("./routes/dashboard");
const aiRoutes = require("./routes/ai");

function createApp() {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean)
    : "*";

  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/employees", employeeRoutes);
  app.use("/api/attendance", attendanceRoutes);
  app.use("/api/tasks", taskRoutes);
  app.use("/api/payroll", payrollRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/ai", aiRoutes);

  // Optional: serve the React build from the same server/port
  // Useful when you want a single origin like http://localhost:3000 for everything.
  if (process.env.SERVE_CLIENT === "true") {
    const clientBuildPath = path.join(__dirname, "..", "..", "client", "build");
    app.use(express.static(clientBuildPath));

    app.use((req, res, next) => {
      if (req.path.startsWith("/api/")) return next();
      return res.sendFile(path.join(clientBuildPath, "index.html"));
    });
  }

  app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = { createApp };

