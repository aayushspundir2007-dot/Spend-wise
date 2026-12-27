import Transaction from "../models/Transaction.js";

const parseDateFilter = (from, to) => {
  if (!from && !to) return undefined;
  const range = {};
  if (from) {
    const d = new Date(from);
    if (isNaN(d)) return null;
    range.$gte = d;
  }
  if (to) {
    const raw = to.length === 10 ? `${to}T23:59:59.999Z` : to;
    const d = new Date(raw);
    if (isNaN(d)) return null;
    range.$lte = d;
  }
  return range;
};

export async function listTransactions(req, res) {
  const { type, category, from, to, search } = req.query;
  const filter = { user: req.userId };
  if (type) {
    if (!["income", "expense"].includes(type)) return res.status(400).json({ message: "type must be income or expense" });
    filter.type = type;
  }
  if (category) filter.category = category;
  if (from || to) {
    const range = parseDateFilter(from, to);
    if (range === null) return res.status(400).json({ message: "Invalid from/to date supplied" });
    filter.date = range;
  }
  if (search) filter.title = { $regex: search, $options: "i" };
  const items = await Transaction.find(filter).sort({ date: -1 }).limit(500);
  res.json(items);
}

export async function createTransaction(req, res) {
  const { type, title, category, amount, date, note } = req.body;
  if (!["income", "expense"].includes(type))
    return res.status(400).json({ message: "type must be income or expense" });
  if (!title?.trim() || !category?.trim())
    return res.status(400).json({ message: "title and category are required" });
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0)
    return res.status(400).json({ message: "amount must be a positive number" });
  const parsedDate = date ? new Date(date) : new Date();
  if (isNaN(parsedDate)) return res.status(400).json({ message: "date is invalid" });
  const item = await Transaction.create({
    user: req.userId, type, title: title.trim(), category: category.trim(),
    amount: Number(amount), date: parsedDate, note: note || ""
  });
  res.status(201).json(item);
}

export async function updateTransaction(req, res) {
  const allowed = ["type", "title", "category", "amount", "date", "note"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  if (updates.type !== undefined && !["income", "expense"].includes(updates.type))
    return res.status(400).json({ message: "type must be income or expense" });
  if (updates.amount !== undefined) {
    if (!Number.isFinite(Number(updates.amount)) || Number(updates.amount) <= 0)
      return res.status(400).json({ message: "amount must be a positive number" });
    updates.amount = Number(updates.amount);
  }
  if (updates.date !== undefined) {
    const d = new Date(updates.date);
    if (isNaN(d)) return res.status(400).json({ message: "date is invalid" });
    updates.date = d;
  }
  if (updates.title !== undefined) updates.title = String(updates.title).trim();
  if (updates.category !== undefined) updates.category = String(updates.category).trim();
  const item = await Transaction.findOneAndUpdate({ _id: req.params.id, user: req.userId }, updates, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: "Transaction not found" });
  res.json(item);
}

export async function deleteTransaction(req, res) {
  const item = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: "Transaction not found" });
  res.json({ message: "Transaction deleted" });
}
