import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import mongoose from "mongoose";
import { monthRange, currentMonth } from "../utils/months.js";

const statusFor = (spent, limit) => {
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  if (pct >= 100) return "exceeded";
  if (pct >= 80) return "warning";
  return "ok";
};

async function budgetsWithUsage(userId, month) {
  const { start, end } = monthRange(month);
  const [budgets, spent] = await Promise.all([
    Budget.find({ user: userId, month }).sort({ category: 1 }),
    Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), type: "expense", date: { $gte: start, $lt: end } } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } }
    ])
  ]);
  const spentMap = Object.fromEntries(spent.map(x => [x._id, x.total]));
  return budgets.map(b => {
    const used = spentMap[b.category] || 0;
    const percent = Math.round((used / b.limit) * 100);
    return { ...b.toObject(), spent: used, percent, status: statusFor(used, b.limit) };
  });
}

export async function listBudgets(req, res) {
  const month = req.query.month || currentMonth();
  res.json(await budgetsWithUsage(req.userId, month));
}

export async function createBudget(req, res) {
  const { category, limit, month } = req.body;
  if (!category?.trim() || !Number.isFinite(Number(limit)) || Number(limit) <= 0)
    return res.status(400).json({ message: "Valid category and limit are required" });
  const targetMonth = month || currentMonth();
  try {
    monthRange(targetMonth);
  } catch {
    return res.status(400).json({ message: "Month must be in YYYY-MM format" });
  }
  const existing = await Budget.findOne({ user: req.userId, category: category.trim(), month: targetMonth });
  const budget = await Budget.findOneAndUpdate(
    { user: req.userId, category: category.trim(), month: targetMonth },
    { $set: { limit: Number(limit) } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  const enriched = (await budgetsWithUsage(req.userId, targetMonth)).find(b => String(b._id) === String(budget._id));
  res.status(existing ? 200 : 201).json(enriched || budget);
}

export async function deleteBudget(req, res) {
  const result = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!result) return res.status(404).json({ message: "Budget not found" });
  res.json({ message: "Budget deleted" });
}
