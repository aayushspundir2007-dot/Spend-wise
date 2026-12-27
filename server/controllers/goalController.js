import Goal from "../models/Goal.js";

export async function listGoals(req, res) {
  res.json(await Goal.find({ user: req.userId }).sort({ createdAt: -1 }));
}
export async function createGoal(req, res) {
  const { title, targetAmount, currentAmount, deadline } = req.body;
  if (!title?.trim() || !Number.isFinite(Number(targetAmount)) || Number(targetAmount) <= 0 || (currentAmount !== undefined && (!Number.isFinite(Number(currentAmount)) || Number(currentAmount) < 0))) return res.status(400).json({ message: "Provide a title, positive target, and non-negative saved amount" });
  const goal = await Goal.create({ user: req.userId, title: title.trim(), targetAmount: Number(targetAmount), currentAmount: Number(currentAmount || 0), deadline: deadline || undefined });
  res.status(201).json(goal);
}
export async function updateGoal(req, res) {
  const updates = {};
  if (req.body.targetAmount !== undefined && (!Number.isFinite(Number(req.body.targetAmount)) || Number(req.body.targetAmount) <= 0)) return res.status(400).json({ message: "Target amount must be positive" });
  if (req.body.currentAmount !== undefined && (!Number.isFinite(Number(req.body.currentAmount)) || Number(req.body.currentAmount) < 0)) return res.status(400).json({ message: "Saved amount cannot be negative" });
  for (const key of ["title", "targetAmount", "currentAmount", "deadline"]) if (req.body[key] !== undefined) updates[key] = req.body[key];
  const goal = await Goal.findOneAndUpdate({ _id: req.params.id, user: req.userId }, updates, { new: true, runValidators: true });
  if (!goal) return res.status(404).json({ message: "Goal not found" });
  res.json(goal);
}
export async function deleteGoal(req, res) {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!goal) return res.status(404).json({ message: "Goal not found" });
  res.json({ message: "Goal deleted" });
}
