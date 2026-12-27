// Seeds two demo accounts with realistic data through the live API.
// Usage: node --env-file=.env seed-demo.js   (from automation/)
import { API_URL } from "./config.js";

const DEMO_PASSWORD = "Demo@1234";

const accounts = [
  {
    name: "Aarav Sharma",
    email: "aarav.demo@spendwise.test",
    income: 52000,
    tx: [
      { m: 0, type: "income", title: "Monthly salary", category: "Salary", amount: 52000 },
      { m: 0, type: "income", title: "Freelance logo design", category: "Freelance", amount: 6000 },
      { m: 0, type: "expense", title: "Flat rent", category: "Bills", amount: 18000 },
      { m: 0, type: "expense", title: "Groceries - BigBasket", category: "Food", amount: 4200 },
      { m: 0, type: "expense", title: "Weekend dinner", category: "Food", amount: 1450 },
      { m: 0, type: "expense", title: "Metro card recharge", category: "Transport", amount: 2000 },
      { m: 0, type: "expense", title: "Electricity bill", category: "Bills", amount: 1850 },
      { m: 0, type: "expense", title: "Movie tickets", category: "Entertainment", amount: 900 },
      { m: -1, type: "income", title: "Monthly salary", category: "Salary", amount: 52000 },
      { m: -1, type: "expense", title: "Flat rent", category: "Bills", amount: 18000 },
      { m: -1, type: "expense", title: "Groceries", category: "Food", amount: 3900 },
      { m: -1, type: "expense", title: "New sneakers", category: "Shopping", amount: 3400 },
      { m: -2, type: "income", title: "Monthly salary", category: "Salary", amount: 51000 },
      { m: -2, type: "expense", title: "Flat rent", category: "Bills", amount: 18000 },
      { m: -2, type: "expense", title: "Groceries", category: "Food", amount: 4100 },
      { m: -3, type: "income", title: "Monthly salary", category: "Salary", amount: 51000 },
      { m: -3, type: "expense", title: "Flat rent", category: "Bills", amount: 18000 },
      { m: -3, type: "expense", title: "Doctor visit", category: "Health", amount: 1500 },
      { m: -4, type: "income", title: "Monthly salary", category: "Salary", amount: 50000 },
      { m: -4, type: "expense", title: "Flat rent", category: "Bills", amount: 18000 },
      { m: -4, type: "expense", title: "Goa trip", category: "Entertainment", amount: 8500 },
      { m: -5, type: "income", title: "Monthly salary", category: "Salary", amount: 50000 },
      { m: -5, type: "expense", title: "Flat rent", category: "Bills", amount: 18000 }
    ],
    budgets: [
      { category: "Food", limit: 6000 },        // ~5650 spent -> warning
      { category: "Transport", limit: 2500 },    // 2000 spent -> ok
      { category: "Bills", limit: 19000 },       // 19850 spent -> exceeded
      { category: "Entertainment", limit: 3000 } // 900 spent -> ok
    ],
    goals: [
      { title: "New laptop", targetAmount: 80000, currentAmount: 35000, deadline: "2027-06-30" },
      { title: "Emergency fund", targetAmount: 150000, currentAmount: 90000 },
      { title: "Japan trip", targetAmount: 120000, currentAmount: 18000, deadline: "2027-12-31" }
    ]
  },
  {
    name: "Priya Verma",
    email: "priya.demo@spendwise.test",
    income: 38000,
    tx: [
      { m: 0, type: "income", title: "Monthly salary", category: "Salary", amount: 38000 },
      { m: 0, type: "income", title: "Tuition classes", category: "Freelance", amount: 8000 },
      { m: 0, type: "expense", title: "Hostel fee", category: "Bills", amount: 9000 },
      { m: 0, type: "expense", title: "Groceries", category: "Food", amount: 2600 },
      { m: 0, type: "expense", title: "Taxi rides", category: "Transport", amount: 2200 },
      { m: 0, type: "expense", title: "Online course", category: "Education", amount: 1500 },
      { m: 0, type: "expense", title: "Concert tickets", category: "Entertainment", amount: 1200 },
      { m: -1, type: "income", title: "Monthly salary", category: "Salary", amount: 38000 },
      { m: -1, type: "expense", title: "Hostel fee", category: "Bills", amount: 9000 },
      { m: -1, type: "expense", title: "Textbooks", category: "Education", amount: 2800 },
      { m: -1, type: "expense", title: "Groceries", category: "Food", amount: 2400 },
      { m: -2, type: "income", title: "Monthly salary", category: "Salary", amount: 37000 },
      { m: -2, type: "expense", title: "Hostel fee", category: "Bills", amount: 9000 },
      { m: -2, type: "expense", title: "Winter jacket", category: "Shopping", amount: 3200 },
      { m: -3, type: "income", title: "Monthly salary", category: "Salary", amount: 37000 },
      { m: -3, type: "expense", title: "Hostel fee", category: "Bills", amount: 9000 },
      { m: -3, type: "expense", title: "Dental checkup", category: "Health", amount: 1800 }
    ],
    budgets: [
      { category: "Food", limit: 3000 },      // 2600 spent -> warning
      { category: "Transport", limit: 5000 }, // 2200 spent -> ok
      { category: "Bills", limit: 9500 },    // 9000 spent -> ok (94% -> warning band actually)
      { category: "Education", limit: 1000 }  // 1500 spent -> exceeded
    ],
    goals: [
      { title: "Master's degree fund", targetAmount: 200000, currentAmount: 65000, deadline: "2027-09-01" },
      { title: "New phone", targetAmount: 35000, currentAmount: 22000 }
    ]
  }
];

const dateInMonth = offset => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 12, 10, 30)).toISOString();
};

const call = async (method, path, { token, body } = {}) => {
  const res = await fetch(API_URL + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${JSON.stringify(json)}`);
  return json;
};

const month = () => new Date().toISOString().slice(0, 7);

const ensureUser = async ({ name, email }) => {
  const login = await fetch(API_URL + "/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: DEMO_PASSWORD })
  });
  if (login.ok) return (await login.json()).token;
  const reg = await fetch(API_URL + "/auth/register", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password: DEMO_PASSWORD })
  });
  if (!reg.ok) throw new Error(`register ${email} -> ${reg.status}`);
  return (await reg.json()).token;
};

for (const account of accounts) {
  const token = await ensureUser(account);
  // Clean previous demo data so re-seeding is idempotent.
  const oldTx = await call("GET", "/transactions", { token });
  for (const t of oldTx) await call("DELETE", `/transactions/${t._id}`, { token });
  const oldBudgets = await call("GET", `/budgets?month=${month()}`, { token });
  for (const b of oldBudgets) await call("DELETE", `/budgets/${b._id}`, { token });
  const oldGoals = await call("GET", "/goals", { token });
  for (const g of oldGoals) await call("DELETE", `/goals/${g._id}`, { token });

  let created = 0;
  for (const t of account.tx) {
    await call("POST", "/transactions", { token, body: { type: t.type, title: t.title, category: t.category, amount: t.amount, date: dateInMonth(t.m) } });
    created++;
  }
  for (const b of account.budgets) await call("POST", "/budgets", { token, body: { ...b, month: month() } });
  for (const g of account.goals) await call("POST", "/goals", { token, body: g });

  const summary = await call("GET", "/analytics/summary", { token });
  const budgets = await call("GET", `/budgets?month=${month()}`, { token });
  const goals = await call("GET", "/goals", { token });
  console.log(`${account.email}: ${created} transactions, ${budgets.length} budgets (${budgets.map(b => `${b.category}=${b.status}`).join(", ")}), ${goals.length} goals, month income=${summary.income} expense=${summary.expense} rate=${summary.savingsRate}`);
}
console.log(`\nDemo login password for both accounts: ${DEMO_PASSWORD}`);
