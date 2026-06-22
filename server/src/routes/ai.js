const express = require("express");

const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:3001";

async function forwardJson(path, { method = "GET", body } = {}) {
  const res = await fetch(`${AI_SERVICE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.detail || data.error || "AI service request failed";
    const err = new Error(msg);
    err.statusCode = res.status;
    throw err;
  }
  return data;
}

router.get("/health", async (req, res, next) => {
  try {
    const data = await forwardJson("/health");
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post("/register", async (req, res, next) => {
  try {
    const data = await forwardJson("/register", {
      method: "POST",
      body: req.body,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post("/train", async (req, res, next) => {
  try {
    const data = await forwardJson("/train", { method: "POST" });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get("/attendance/status", async (req, res, next) => {
  try {
    const data = await forwardJson("/attendance/status");
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post("/attendance/start", async (req, res, next) => {
  try {
    const data = await forwardJson("/attendance/start", { method: "POST" });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post("/attendance/stop", async (req, res, next) => {
  try {
    const data = await forwardJson("/attendance/stop", { method: "POST" });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

