import { useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import StatCard from "./components/StatCard";
import Modal from "./components/Modal";
import TransactionForm from "./components/TransactionForm";
import api from "./services/api";
import {
  ArrowDownLeft, ArrowUpRight, Wallet, Plus, Search, Trash2, Pencil, TrendingUp,
  Target, Sparkles, RefreshCw, FileText, Download, Receipt
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell
} from "recharts";

const money = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
const dateLabel = d => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const colors = ["#8b7cf6", "#39c6a5", "#f59e0b", "#f472b6", "#60a5fa", "#a78bfa"];
const thisMonth = () => new Date().toISOString().slice(0, 7);

function Loading() {
  return (
    <div className="grid min-h-screen place-items-center text-slate-400">
      <div className="text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
        <p className="text-sm">Loading SpendWise...</p>
      </div>
    </div>
  );
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return user ? children : <Navigate to="/login" />;
}

function AuthPage({ mode }) {
  const { login, register, user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" />;
  const submit = async e => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      nav("/");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between p-8 lg:p-14">
        <Link to="/" className="flex items-center gap-3 text-xl font-bold">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/20 text-violet-300"><Wallet /></span>
          SpendWise
        </Link>
        <div className="mx-auto w-full max-w-md py-12">
          <div className="mb-8">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-violet-300">Your money, understood</div>
            <h1 className="text-3xl font-semibold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
            <p className="mt-2 text-sm text-slate-400">
              {mode === "login" ? "Sign in to continue to your financial dashboard." : "Start building better money habits today."}
            </p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="field-label">Full name</label>
                <input className="field" required value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name" data-testid="register-name" />
              </div>
            )}
            <div>
              <label className="field-label">Email address</label>
              <input className="field" type="email" required value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com" data-testid="auth-email" />
            </div>
            <div>
              <label className="field-label">Password</label>
              <input className="field" type="password" minLength="8" required value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="At least 8 characters" data-testid="auth-password" />
            </div>
            {error && <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300" data-testid="auth-error">{error}</p>}
            <button data-testid="auth-submit" disabled={busy} className="btn-primary w-full">
              {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            {mode === "login" ? "New to SpendWise?" : "Already have an account?"}{" "}
            <Link className="font-medium text-violet-300 hover:text-violet-200" to={mode === "login" ? "/register" : "/login"}>
              {mode === "login" ? "Create account" : "Sign in"}
            </Link>
          </p>
        </div>
        <p className="text-xs text-slate-600">© {new Date().getFullYear()} SpendWise. Make every rupee count.</p>
      </div>
      <div className="relative hidden overflow-hidden border-l border-white/5 bg-gradient-to-br from-[#171633] via-[#111827] to-[#0a1220] p-14 lg:flex lg:flex-col lg:justify-center">
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative max-w-lg">
          <div className="mb-6 inline-flex rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1.5 text-xs text-violet-200">A clearer view of your finances</div>
          <h2 className="text-5xl font-semibold leading-tight">Small steps.<br /><span className="text-violet-300">Stronger</span> finances.</h2>
          <p className="mt-5 max-w-md leading-7 text-slate-400">See where your money goes, build thoughtful budgets, and make confident decisions with one simple workspace.</p>
          <div className="mt-12 rounded-2xl border border-white/10 bg-white/[.05] p-6 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Monthly savings rate</span>
              <span className="text-emerald-300">+18.6%</span>
            </div>
            <div className="mt-5 flex h-24 items-end gap-2">
              {[35, 48, 42, 62, 55, 78, 67, 92, 75, 100, 82, 94].map((h, i) => (
                <div key={i} style={{ height: `${h}%` }} className="flex-1 rounded-t-md bg-gradient-to-t from-violet-600/50 to-violet-300" />
              ))}
            </div>
            <div className="mt-3 flex justify-between text-[10px] text-slate-600"><span>JAN</span><span>APR</span><span>AUG</span><span>DEC</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageTitle({ eyebrow, title, sub, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-violet-300">{eyebrow}</div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {sub && <p className="mt-2 text-sm text-slate-500">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

function Empty({ text }) { return <div className="py-12 text-center text-sm text-slate-500">{text}</div>; }

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = () => api.get("/analytics/summary").then(r => setData(r.data)).catch(() => setError("Could not load dashboard data."));
  useEffect(() => { load(); }, []);
  const chart = useMemo(() => {
    if (!data) return [];
    const map = {};
    data.monthly.forEach(x => {
      const key = `${x._id.year}-${String(x._id.month).padStart(2, "0")}`;
      map[key] ??= { month: new Date(x._id.year, x._id.month - 1).toLocaleDateString("en-IN", { month: "short" }), income: 0, expense: 0 };
      map[key][x._id.type] = x.total;
    });
    return Object.values(map);
  }, [data]);
  if (error) return <p className="text-rose-300">{error}</p>;
  if (!data) return <Loading />;
  return (
    <>
      <PageTitle eyebrow="Overview" title="Your dashboard" sub={`A snapshot of your money for ${data.month || thisMonth()}.`}
        action={<button onClick={load} className="btn-secondary"><RefreshCw size={15} /> Refresh</button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Net cash flow" value={money(data.balance)} hint="Income minus expenses this month" icon={Wallet} tone="violet" />
        <StatCard label="Total income" value={money(data.income)} hint="Money received this month" icon={ArrowDownLeft} tone="green" />
        <StatCard label="Total expenses" value={money(data.expense)} hint="Money spent this month" icon={ArrowUpRight} tone="rose" />
        <StatCard label="Savings rate" value={data.savingsRate === null ? "—" : `${data.savingsRate}%`} hint="Based on recorded income" icon={TrendingUp} tone="blue" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="panel">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Cash flow</h2>
              <p className="mt-1 text-xs text-slate-500">Income vs expenses · last 6 months</p>
            </div>
            <span className="rounded-lg bg-violet-500/10 px-2.5 py-1 text-xs text-violet-300">6 months</span>
          </div>
          <div className="h-64">
            {chart.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chart}>
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#39c6a5" stopOpacity={.25} /><stop offset="95%" stopColor="#39c6a5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b7cf6" stopOpacity={.25} /><stop offset="95%" stopColor="#8b7cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#ffffff0c" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v / 1000}k`} />
                  <Tooltip contentStyle={{ background: "#111827", border: "1px solid #ffffff18", borderRadius: 12 }} formatter={v => money(v)} />
                  <Area type="monotone" dataKey="income" stroke="#39c6a5" fill="url(#incomeFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expense" stroke="#8b7cf6" fill="url(#expenseFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <Empty text="Add transactions to see your cash flow chart." />}
          </div>
          <div className="mt-3 flex gap-5 text-xs text-slate-400">
            <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-emerald-400" />Income</span>
            <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-violet-400" />Expenses</span>
          </div>
        </section>
        <section className="panel">
          <h2 className="font-semibold">Spending breakdown</h2>
          <p className="mt-1 text-xs text-slate-500">By category this month</p>
          <div className="h-56">
            {data.categories.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.categories} dataKey="value" nameKey="_id" innerRadius={58} outerRadius={85} paddingAngle={4}>
                    {data.categories.map((x, i) => <Cell key={x._id} fill={colors[i % colors.length]} />)}
                  </Pie>
                  <Tooltip formatter={v => money(v)} contentStyle={{ background: "#111827", border: "1px solid #ffffff18", borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <Empty text="No expenses recorded this month." />}
          </div>
          <div className="space-y-2">
            {data.categories.slice(0, 4).map((c, i) => (
              <div key={c._id} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-400"><i className="h-2 w-2 rounded-full" style={{ background: colors[i % colors.length] }} />{c._id}</span>
                <span className="font-medium">{money(c.value)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="panel mt-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Recent transactions</h2>
            <p className="mt-1 text-xs text-slate-500">Your latest activity</p>
          </div>
          <Link to="/transactions" className="text-xs font-medium text-violet-300 hover:text-violet-200">View all →</Link>
        </div>
        <TransactionList items={data.recent} compact />
      </section>
    </>
  );
}

function TransactionList({ items, onDelete, onEdit, compact = false }) {
  if (!items?.length) return <Empty text="No transactions yet. Add your first transaction to get started." />;
  return (
    <div className="divide-y divide-white/[.05]">
      {items.map(t => (
        <div key={t._id} className="flex items-center gap-3 py-3">
          <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${t.type === "income" ? "bg-emerald-500/10 text-emerald-300" : "bg-rose-500/10 text-rose-300"}`}>
            {t.type === "income" ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium">{t.title}</div>
            <div className="mt-1 text-xs text-slate-500">{t.category} · {dateLabel(t.date)}</div>
          </div>
          <div className={`text-sm font-semibold ${t.type === "income" ? "text-emerald-300" : "text-slate-200"}`}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</div>
          {!compact && (
            <div className="ml-2 flex gap-1">
              <button onClick={() => onEdit(t)} className="icon-btn" title="Edit"><Pencil size={15} /></button>
              <button onClick={() => onDelete(t._id)} className="icon-btn hover:!text-rose-300" title="Delete"><Trash2 size={15} /></button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Transactions() {
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [error, setError] = useState("");
  const load = () => api.get("/transactions").then(r => setItems(r.data)).catch(() => setError("Unable to load transactions."));
  useEffect(() => { load(); }, []);
  const categories = useMemo(() => ["all", ...new Set(items.map(t => t.category))], [items]);
  const filtered = items.filter(t =>
    (type === "all" || t.type === type) &&
    (category === "all" || t.category === category) &&
    `${t.title} ${t.category}`.toLowerCase().includes(search.toLowerCase())
  );
  const save = async form => {
    try {
      if (editing) await api.put(`/transactions/${editing._id}`, form);
      else await api.post("/transactions", form);
      setModal(false); setEditing(null); load();
    } catch (e) { setError(e.response?.data?.message || "Could not save transaction."); }
  };
  const remove = async id => {
    if (!window.confirm("Delete this transaction?")) return;
    try { await api.delete(`/transactions/${id}`); load(); } catch (e) { setError(e.response?.data?.message || "Could not delete transaction."); }
  };
  return (
    <>
      <PageTitle eyebrow="Activity" title="Transactions" sub="Keep every rupee accounted for."
        action={<button data-testid="add-transaction" onClick={() => { setEditing(null); setModal(true); }} className="btn-primary"><Plus size={16} /> Add transaction</button>} />
      {error && <p className="mb-4 text-sm text-rose-300">{error}</p>}
      <div className="panel">
        <div className="mb-5 flex flex-wrap gap-3">
          <div className="relative min-w-48 flex-1">
            <Search className="absolute left-3 top-3 text-slate-500" size={16} />
            <input className="field pl-10" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..." data-testid="transaction-search" />
          </div>
          <select className="field w-auto min-w-36" value={type} onChange={e => setType(e.target.value)} data-testid="transaction-type-filter">
            <option value="all">All types</option><option value="expense">Expenses</option><option value="income">Income</option>
          </select>
          <select className="field w-auto min-w-36" value={category} onChange={e => setCategory(e.target.value)} data-testid="transaction-category-filter">
            {categories.map(c => <option key={c} value={c}>{c === "all" ? "All categories" : c}</option>)}
          </select>
        </div>
        <TransactionList items={filtered} onDelete={remove} onEdit={t => { setEditing(t); setModal(true); }} />
      </div>
      {modal && (
        <Modal title={editing ? "Edit transaction" : "Add transaction"} onClose={() => setModal(false)}>
          <TransactionForm initial={editing ? { ...editing, date: editing.date?.slice(0, 10) } : null}
            onSubmit={save} onCancel={() => setModal(false)} />
        </Modal>
      )}
    </>
  );
}

function Budgets() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ category: "Food", limit: "" });
  const [error, setError] = useState("");
  const month = thisMonth();
  const load = () => api.get(`/budgets?month=${month}`).then(r => setItems(r.data)).catch(() => setError("Could not load budgets."));
  useEffect(() => { load(); }, []);
  const save = async e => {
    e.preventDefault(); setError("");
    try {
      await api.post("/budgets", { ...form, limit: Number(form.limit), month });
      setForm({ ...form, limit: "" }); load();
    } catch (err) { setError(err.response?.data?.message || "Could not save budget."); }
  };
  const remove = async id => {
    if (!window.confirm("Remove this budget?")) return;
    try { await api.delete(`/budgets/${id}`); load(); } catch (e) { setError(e.response?.data?.message || "Could not delete budget."); }
  };
  return (
    <>
      <PageTitle eyebrow="Planning" title="Monthly budgets" sub="Set category limits and keep spending on track." />
      <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <section className="panel h-fit">
          <h2 className="mb-1 font-semibold">Create or update a budget</h2>
          <p className="mb-5 text-xs text-slate-500">Budget for {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="field-label">Category</label>
              <select className="field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} data-testid="budget-category">
                {["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Other"].map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Monthly limit (₹)</label>
              <input className="field" required type="number" min="1" value={form.limit}
                onChange={e => setForm({ ...form, limit: e.target.value })} placeholder="e.g. 5000" data-testid="budget-limit" />
            </div>
            {error && <p className="text-xs text-rose-300">{error}</p>}
            <button className="btn-primary w-full" data-testid="budget-save">Save budget</button>
          </form>
        </section>
        <section className="panel">
          <h2 className="mb-5 font-semibold">Your category limits</h2>
          {!items.length ? <Empty text="No budgets set yet. Create your first category budget." /> : (
            <div className="space-y-5">
              {items.map(b => {
                const pct = Math.min(100, b.percent ?? Math.round(b.spent / b.limit * 100));
                return (
                  <div key={b._id} data-testid="budget-item">
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">{b.category}</div>
                        <div className="mt-1 text-xs text-slate-500">{money(b.spent)} spent of {money(b.limit)}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-semibold ${b.status === "exceeded" || pct >= 100 ? "text-rose-300" : b.status === "warning" || pct >= 80 ? "text-amber-300" : "text-emerald-300"}`}>{pct}% · {b.status || "ok"}</span>
                        <button onClick={() => remove(b._id)} className="icon-btn"><Trash2 size={14} /></button>
                      </div>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/5">
                      <div className={`h-full rounded-full ${b.status === "exceeded" || pct >= 100 ? "bg-rose-400" : b.status === "warning" || pct >= 80 ? "bg-amber-400" : "bg-violet-400"}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Goals() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", targetAmount: "", currentAmount: "", deadline: "" });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const load = () => api.get("/goals").then(r => setItems(r.data)).catch(() => setError("Could not load goals."));
  useEffect(() => { load(); }, []);
  const save = async e => {
    e.preventDefault(); setError("");
    try {
      const payload = { title: form.title, targetAmount: Number(form.targetAmount), currentAmount: Number(form.currentAmount || 0), deadline: form.deadline || undefined };
      if (editing) await api.put(`/goals/${editing._id}`, payload);
      else await api.post("/goals", payload);
      setEditing(null); setForm({ title: "", targetAmount: "", currentAmount: "", deadline: "" }); load();
    } catch (err) { setError(err.response?.data?.message || "Could not save goal."); }
  };
  const remove = async id => {
    if (!window.confirm("Delete this savings goal?")) return;
    try { await api.delete(`/goals/${id}`); load(); } catch (e) { setError(e.response?.data?.message || "Could not delete goal."); }
  };
  const edit = g => {
    setEditing(g);
    setForm({ title: g.title, targetAmount: String(g.targetAmount), currentAmount: String(g.currentAmount ?? 0), deadline: g.deadline ? g.deadline.slice(0, 10) : "" });
  };
  return (
    <>
      <PageTitle eyebrow="Future plans" title="Savings goals" sub="Turn your plans into milestones." />
      <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <section className="panel h-fit">
          <h2 className="mb-5 font-semibold">{editing ? "Update savings goal" : "Create a savings goal"}</h2>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="field-label">Goal name</label>
              <input className="field" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. New laptop" data-testid="goal-title" />
            </div>
            <div>
              <label className="field-label">Target amount (₹)</label>
              <input className="field" required type="number" min="1" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} placeholder="50000" data-testid="goal-target" />
            </div>
            <div>
              <label className="field-label">Already saved (₹)</label>
              <input className="field" type="number" min="0" value={form.currentAmount} onChange={e => setForm({ ...form, currentAmount: e.target.value })} placeholder="0" data-testid="goal-current" />
            </div>
            <div>
              <label className="field-label">Target date (optional)</label>
              <input className="field" type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
            </div>
            {error && <p className="text-xs text-rose-300">{error}</p>}
            <button className="btn-primary w-full" data-testid="goal-save">{editing ? "Update goal" : "Create goal"}</button>
            {editing && <button type="button" className="btn-secondary w-full" onClick={() => { setEditing(null); setForm({ title: "", targetAmount: "", currentAmount: "", deadline: "" }); }}>Cancel edit</button>}
          </form>
        </section>
        <section className="panel">
          <h2 className="mb-5 font-semibold">Your goals</h2>
          {!items.length ? <Empty text="No savings goals yet. Add one to start tracking progress." /> : (
            <div className="space-y-4">
              {items.map(g => {
                const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
                return (
                  <div key={g._id} className="rounded-xl border border-white/[.06] bg-white/[.02] p-4" data-testid="goal-item">
                    <div className="flex justify-between gap-3">
                      <div>
                        <div className="font-medium">{g.title}</div>
                        <div className="mt-1 text-xs text-slate-500">{g.deadline ? `Target ${dateLabel(g.deadline)}` : "No target date"}</div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => edit(g)} className="icon-btn" title="Edit"><Pencil size={15} /></button>
                        <button onClick={() => remove(g._id)} className="icon-btn" title="Delete"><Trash2 size={15} /></button>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-between text-xs">
                      <span className="text-slate-400">{money(g.currentAmount)} saved</span>
                      <span className="text-slate-300">{money(g.targetAmount)}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-3 text-xs font-medium text-violet-300">{pct}% complete</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function AIPage() {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async () => {
    setBusy(true); setError("");
    try { const { data } = await api.post("/ai/insights"); setResult(data); }
    catch (e) { setError(e.response?.data?.message || "Unable to generate insights."); }
    finally { setBusy(false); }
  };
  useEffect(() => { run(); }, []);
  return (
    <>
      <PageTitle eyebrow="Smart money" title="AI financial insights" sub="Understand your spending patterns and discover practical next steps."
        action={<button className="btn-primary" onClick={run} disabled={busy}><Sparkles size={16} />{busy ? "Analyzing..." : "Refresh insights"}</button>} />
      <div className="panel overflow-hidden">
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500/15 text-violet-300"><Sparkles /></div>
          <div>
            <h2 className="font-semibold">Your money snapshot</h2>
            <p className="text-xs text-slate-500">Based on transactions recorded this month</p>
          </div>
        </div>
        {busy ? (
          <div className="py-12 text-center text-sm text-slate-400">
            <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />Analyzing your spending...
          </div>
        ) : error ? <p className="text-sm text-rose-300">{error}</p> : result && (
          <>
            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              {[["Income", result.data.income], ["Expenses", result.data.expense], ["Net", result.data.savings]].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/[.03] p-4">
                  <div className="text-xs text-slate-500">{k}</div>
                  <div className="mt-2 text-xl font-semibold">{money(v)}</div>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              {(Array.isArray(result.insights) ? result.insights : [result.insights]).map((tip, i) => (
                <div key={i} className="flex gap-3 rounded-xl border border-white/[.06] bg-white/[.02] p-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-violet-500/15 text-xs font-semibold text-violet-300">{i + 1}</span>
                  <p className="text-sm leading-6 text-slate-300">{tip}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[11px] text-slate-600">Insight source: {result.source === "ai" ? "AI-assisted analysis" : "Built-in spending rules"}. Educational information only, not professional financial advice.</p>
          </>
        )}
      </div>
    </>
  );
}

function Reports() {
  const [month, setMonth] = useState(thisMonth());
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [receiptText, setReceiptText] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [receiptError, setReceiptError] = useState("");
  const load = () => api.get("/reports/monthly", { params: { month } }).then(r => setData(r.data)).catch(e => setError(e.response?.data?.message || "Could not load report."));
  useEffect(() => { load(); }, [month]);
  const download = async format => {
    try {
      const r = await api.get("/reports/export", { params: { month, format }, responseType: "blob" });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `spendwise-${month}.${format === "excel" ? "xls" : "csv"}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) { setError("Export failed."); }
  };
  const parseReceipt = async e => {
    e.preventDefault(); setReceiptError(""); setReceipt(null);
    try { const { data: r } = await api.post("/receipts/parse", { text: receiptText }); setReceipt(r); }
    catch (e) { setReceiptError(e.response?.data?.message || "Could not parse receipt."); }
  };
  return (
    <>
      <PageTitle eyebrow="Records" title="Monthly report" sub="A complete monthly summary with exports and receipt capture." />
      {error && <p className="mb-4 text-sm text-rose-300">{error}</p>}
      <div className="panel mb-5 flex flex-wrap items-end gap-4">
        <div>
          <label className="field-label">Report month</label>
          <input className="field w-48" type="month" value={month} onChange={e => setMonth(e.target.value)} data-testid="report-month" />
        </div>
        <div className="flex gap-2">
          <button className="btn-primary" onClick={() => download("csv")} data-testid="export-csv"><Download size={16} /> Export CSV</button>
          <button className="btn-secondary" onClick={() => download("excel")} data-testid="export-excel"><Download size={16} /> Export Excel</button>
        </div>
      </div>
      {!data ? <Loading /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Income" value={money(data.income)} hint={`Report month ${data.month}`} icon={ArrowDownLeft} tone="green" />
            <StatCard label="Expenses" value={money(data.expense)} hint={`${data.transactionCount} transactions`} icon={ArrowUpRight} tone="rose" />
            <StatCard label="Balance" value={money(data.balance)} hint="Income minus expenses" icon={Wallet} tone="violet" />
            <StatCard label="Savings rate" value={data.savingsRate === null ? "—" : `${data.savingsRate}%`} hint="Of recorded income" icon={TrendingUp} tone="blue" />
          </div>
          <div className="mt-5 grid gap-5 xl:grid-cols-2">
            <section className="panel">
              <h2 className="mb-4 font-semibold">Category spending</h2>
              {data.categories.length ? (
                <div className="space-y-2">
                  {data.categories.map(c => (
                    <div key={c.category} className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">{c.category} <span className="text-xs text-slate-600">({c.count})</span></span>
                      <span className="font-medium">{money(c.total)}</span>
                    </div>
                  ))}
                </div>
              ) : <Empty text="No expenses recorded for this month." />}
            </section>
            <section className="panel">
              <h2 className="mb-4 font-semibold">Budget status</h2>
              {data.budgets.length ? (
                <div className="space-y-3">
                  {data.budgets.map(b => (
                    <div key={b.category} className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">{b.category}</span>
                      <span className={`font-medium ${b.status === "exceeded" ? "text-rose-300" : b.status === "warning" ? "text-amber-300" : "text-emerald-300"}`}>{b.percent}% · {b.status}</span>
                    </div>
                  ))}
                </div>
              ) : <Empty text="No budgets set for this month." />}
            </section>
          </div>
          {data.warnings.length > 0 && (
            <div className="panel mt-5 border-amber-400/20">
              <h2 className="mb-3 font-semibold text-amber-300">Budget warnings</h2>
              <div className="space-y-2">
                {data.warnings.map(w => <p key={w.category} className="text-sm text-slate-300">{w.category}: spent {money(w.spent)} of {money(w.limit)} ({w.status}).</p>)}
              </div>
            </div>
          )}
        </>
      )}
      <section className="panel mt-5">
        <div className="mb-2 flex items-center gap-2"><Receipt size={18} className="text-violet-300" /><h2 className="font-semibold">Capture a receipt</h2></div>
        <p className="mb-4 text-xs text-slate-500">Paste receipt text to extract merchant, amount and date.</p>
        <form onSubmit={parseReceipt} className="space-y-3">
          <textarea className="field h-28" value={receiptText} onChange={e => setReceiptText(e.target.value)}
            placeholder={"e.g.\nFresh Mart\n2026-12-27\nTotal Rs. 549.99"} data-testid="receipt-text" />
          <button className="btn-primary" data-testid="receipt-parse">Extract details</button>
        </form>
        {receiptError && <p className="mt-3 text-sm text-rose-300">{receiptError}</p>}
        {receipt && (
          <div className="mt-4 rounded-xl border border-white/[.06] bg-white/[.02] p-4 text-sm">
            <p><span className="text-slate-500">Merchant:</span> {receipt.title}</p>
            <p><span className="text-slate-500">Amount:</span> {receipt.amount ? money(receipt.amount) : "not detected"}</p>
            <p><span className="text-slate-500">Date:</span> {receipt.date || "not detected"}</p>
          </div>
        )}
      </section>
    </>
  );
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <Loading />;
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/ai" element={<AIPage />} />
        <Route path="/reports" element={<Reports />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
