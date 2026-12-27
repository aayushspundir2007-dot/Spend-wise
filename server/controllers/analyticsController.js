import Transaction from "../models/Transaction.js";
import mongoose from "mongoose";
import { monthRange, currentMonth, trailingMonthsRange } from "../utils/months.js";

export async function summary(req, res) {
  const month = req.query.month || currentMonth();
  try { monthRange(month); } catch { return res.status(400).json({ message: "Month must be in YYYY-MM format" }); }
  const { start, end } = monthRange(month);
  const trail = trailingMonthsRange(6);
  const [totals, recent, categories, monthly] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId), date: { $gte: start, $lt: end } } },
      { $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } }
    ]),
    Transaction.find({ user: req.userId }).sort({ date: -1 }).limit(6),
    Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId), type: "expense", date: { $gte: start, $lt: end } } },
      { $group: { _id: "$category", value: { $sum: "$amount" } } }, { $sort: { value: -1 } }
    ]),
    Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId), date: { $gte: trail.start, $lt: trail.end } } },
      { $group: { _id: { year: { $year: "$date" }, month: { $month: "$date" }, type: "$type" }, total: { $sum: "$amount" } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ])
  ]);
  const income = totals.find(x => x._id === "income")?.total || 0;
  const expense = totals.find(x => x._id === "expense")?.total || 0;
  res.json({
    month,
    income,
    expense,
    balance: income - expense,
    savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : null,
    categories,
    monthly,
    recent
  });
}
