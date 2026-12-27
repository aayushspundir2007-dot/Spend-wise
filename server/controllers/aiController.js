import Transaction from "../models/Transaction.js";
import { monthRange, currentMonth } from "../utils/months.js";

export async function insights(req, res) {
  const month = currentMonth();
  const { start } = monthRange(month);
  const transactions = await Transaction.find({ user: req.userId, date: { $gte: start } }).sort({ date: -1 }).limit(300);
  const expense = transactions.filter(t => t.type === "expense");
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const total = expense.reduce((s, t) => s + t.amount, 0);
  const byCategory = {};
  expense.forEach(t => byCategory[t.category] = (byCategory[t.category] || 0) + t.amount);
  const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const context = { month, income, expense: total, savings: income - total, topCategories: top, transactionCount: transactions.length };

  if (process.env.AI_API_KEY) {
    try {
      const base = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
      const response = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.AI_API_KEY}` },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are SpendWise, a careful personal budgeting assistant. Give practical, non-judgmental observations based only on supplied figures. Do not claim to be a certified financial advisor. Return 3-5 concise bullet points." },
            { role: "user", content: `Analyze this current-month spending data in INR: ${JSON.stringify(context)}` }
          ],
          temperature: 0.4
        })
      });
      if (!response.ok) throw new Error("AI provider request failed");
      const data = await response.json();
      return res.json({ source: "ai", insights: data.choices?.[0]?.message?.content || "No insight returned.", data: context });
    } catch (err) {
      console.error("AI provider error:", err.message);
    }
  }
  const tips = [];
  if (!transactions.length) tips.push("Add a few transactions to unlock personalized spending insights.");
  else {
    if (income > 0) tips.push(total > income ? "Your recorded expenses are higher than your income this month. Review discretionary spending." : `You have recorded ₹${Math.max(0, income - total).toLocaleString("en-IN")} remaining after expenses this month.`);
    if (top[0]) tips.push(`${top[0][0]} is your largest recorded expense category at ₹${top[0][1].toLocaleString("en-IN")}.`);
    if (expense.length >= 5) tips.push("Review recurring small purchases; several small transactions can add up over a month.");
    tips.push("Set category budgets and check them weekly to spot overspending early.");
  }
  res.json({ source: "rules", insights: tips, data: context });
}
