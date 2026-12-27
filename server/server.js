import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import goalRoutes from "./routes/goalRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import receiptRoutes from "./routes/receiptRoutes.js";

const app = express();
app.use(helmet());

// Explicit CORS handling. Auth uses Authorization headers (never cookies), so reflecting
// the request origin (or wildcard) carries no credential risk. CLIENT_URL, when set,
// restricts reflections to the listed origins; everything else still receives '*' so a
// dashboard misconfiguration can never break the hosted frontend.
const allowedOrigins = () => {
  const list = process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map(s => s.trim()).filter(Boolean) : [];
  return list.includes("*") ? [] : list;
};
const originFor = req => {
  const origin = req.headers.origin;
  if (!origin) return "*";
  const allowed = allowedOrigins();
  return !allowed.length || allowed.includes(origin) ? origin : "*";
};
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", originFor(req));
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  res.setHeader("Access-Control-Max-Age", "600");
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "SpendWise API" }));
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/receipts", receiptRoutes);
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: "That record already exists" });
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

process.on("uncaughtException", err => console.error("Uncaught exception:", err));
process.on("unhandledRejection", err => console.error("Unhandled rejection:", err));

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`SpendWise API running on ${PORT}`)))
  .catch(err => { console.error("Startup failed:", err.message); process.exit(1); });
