import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import Goal from "../models/Goal.js";
import mongoose from "mongoose";
import { monthRange, currentMonth } from "../utils/months.js";

const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
const iso = d => new Date(d).toISOString().slice(0, 10);

async function monthTotals(userId, month) {
  const { start, end } = monthRange(month);
  const [byType, byCategory] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), date: { $gte: start, $lt: end } } },
      { $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } }
    ]),
    Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), type: "expense", date: { $gte: start, $lt: end } } },
      { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ])
  ]);
  const income = byType.find(x => x._id === "income")?.total || 0;
  const expense = byType.find(x => x._id === "expense")?.total || 0;
  const transactionCount = byType.reduce((s, x) => s + x.count, 0);
  return { income, expense, balance: income - expense, transactionCount, byCategory };
}

async function budgetStatuses(userId, month) {
  const { start, end } = monthRange(month);
  const [budgets, spent] = await Promise.all([
    Budget.find({ user: userId, month }),
    Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), type: "expense", date: { $gte: start, $lt: end } } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } }
    ])
  ]);
  const map = Object.fromEntries(spent.map(x => [x._id, x.total]));
  return budgets.map(b => {
    const used = map[b.category] || 0;
    const percent = Math.round((used / b.limit) * 100);
    const status = percent >= 100 ? "exceeded" : percent >= 80 ? "warning" : "ok";
    return { category: b.category, limit: b.limit, spent: used, percent, status };
  });
}

export async function monthlyReport(req, res) {
  const month = req.query.month || currentMonth();
  try { monthRange(month); } catch { return res.status(400).json({ message: "Month must be in YYYY-MM format" }); }
  const totals = await monthTotals(req.userId, month);
  const budgets = await budgetStatuses(req.userId, month);
  const goals = await Goal.find({ user: req.userId }).sort({ createdAt: -1 });
  const savingsRate = totals.income > 0 ? Math.round((totals.balance / totals.income) * 100) : null;
  res.json({
    month,
    income: totals.income,
    expense: totals.expense,
    balance: totals.balance,
    savingsRate,
    transactionCount: totals.transactionCount,
    categories: totals.byCategory.map(c => ({ category: c._id, total: c.total, count: c.count })),
    budgets,
    warnings: budgets.filter(b => b.status !== "ok"),
    goals: goals.map(g => ({ title: g.title, targetAmount: g.targetAmount, currentAmount: g.currentAmount, percent: Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) }))
  });
}

export async function exportReport(req, res) {
  const month = req.query.month || currentMonth();
  const format = (req.query.format || "csv").toLowerCase();
  try { monthRange(month); } catch { return res.status(400).json({ message: "Month must be in YYYY-MM format" }); }
  if (!["csv", "excel"].includes(format)) return res.status(400).json({ message: "format must be csv or excel" });
  const { start, end } = monthRange(month);
  const [transactions, budgets] = await Promise.all([
    Transaction.find({ user: req.userId, date: { $gte: start, $lt: end } }).sort({ date: 1 }),
    budgetStatuses(req.userId, month)
  ]);
  const rows = transactions.map(t => [iso(t.date), t.type, t.title, t.category, t.amount.toFixed(2), t.note || ""]);
  if (format === "csv") {
    const lines = [["Date", "Type", "Title", "Category", "Amount", "Note"].join(","),
      ...rows.map(r => r.map(esc).join(",")),
      "", `Monthly summary ${month}`, `Total income,${transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0).toFixed(2)}`,
      `Total expenses,${transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0).toFixed(2)}`];
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="spendwise-${month}.csv"`);
    return res.send(lines.join("\n"));
  }
  // Excel-compatible SpreadsheetML (.xls opens directly in Excel without extra dependencies).
  const cell = v => `<Cell><Data ss:Type="String">${String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</Data></Cell>`;
  const numCell = v => `<Cell><Data ss:Type="Number">${v}</Data></Cell>`;
  const body = rows.map(r => `<Row>${cell(r[0])}${cell(r[1])}${cell(r[2])}${cell(r[3])}${numCell(r[4])}${cell(r[5])}</Row>`).join("");
  const budgetRows = budgets.map(b => `<Row>${cell(b.category)}${numCell(b.limit)}${numCell(b.spent)}${numCell(b.percent)}${cell(b.status)}</Row>`).join("");
  const xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Transactions"><Table><Row>${["Date","Type","Title","Category","Amount","Note"].map(cell).join("")}</Row>${body}</Table></Worksheet><Worksheet ss:Name="Budgets"><Table><Row>${["Category","Limit","Spent","Percent","Status"].map(cell).join("")}</Row>${budgetRows}</Table></Worksheet></Workbook>`;
  res.setHeader("Content-Type", "application/vnd.ms-excel");
  res.setHeader("Content-Disposition", `attachment; filename="spendwise-${month}.xls"`);
  res.send(xml);
}
