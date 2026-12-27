import "dotenv/config";
import express from "express";
import cors from "cors";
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
const corsOptions = {
  origin(origin, callback) {
    // Auth uses Authorization headers (no cookies), so reflecting the request origin is safe.
    // CLIENT_URL, when set, restricts to the listed origins; unknown origins still receive
    // a permissive '*' response rather than a hard failure so a dashboard misconfiguration
    // can never take the hosted frontend down.
    const allowed = process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map(s => s.trim()).filter(Boolean) : [];
    if (!allowed.length || allowed.includes("*") || !origin || allowed.includes(origin)) return callback(null, true);
    callback(null, false);
  }
};
app.use(cors(corsOptions));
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
