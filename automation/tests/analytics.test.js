import { test } from "node:test";
import assert from "node:assert/strict";
import { call, registerUser } from "../helpers/api.js";

const add = (token, body) => call("POST", "/transactions", { token, body });

// TC34 Analytics requires auth
test("TC34 analytics summary without token returns 401", async () => {
  const res = await call("GET", "/analytics/summary");
  assert.equal(res.status, 401);
});

// TC35 Summary response structure
test("TC35 analytics summary returns required fields", async () => {
  const user = await registerUser();
  const res = await call("GET", "/analytics/summary", { token: user.token });
  assert.equal(res.status, 200);
  for (const key of ["month", "income", "expense", "balance", "savingsRate", "categories", "monthly", "recent"])
    assert.ok(key in res.json, `missing field ${key}`);
});

// TC36-TC39 Dashboard math against seeded data
test("TC36 income, expense, balance and savings rate are computed correctly", async () => {
  const user = await registerUser();
  await add(user.token, { type: "income", title: "QA salary", category: "Salary", amount: 10000 });
  await add(user.token, { type: "expense", title: "QA rent", category: "Bills", amount: 2500 });
  await add(user.token, { type: "expense", title: "QA food", category: "Food", amount: 1500 });
  await add(user.token, { type: "expense", title: "QA bus", category: "Transport", amount: 500 });
  const res = await call("GET", "/analytics/summary", { token: user.token });
  assert.equal(res.json.income, 10000);
  assert.equal(res.json.expense, 4500);
  assert.equal(res.json.balance, 5500);
  assert.equal(res.json.savingsRate, 55);
});

// TC39b Spending categories aggregated correctly
test("TC39b expense categories aggregate amounts per category", async () => {
  const user = await registerUser();
  await add(user.token, { type: "expense", title: "QA food 1", category: "Food", amount: 300 });
  await add(user.token, { type: "expense", title: "QA food 2", category: "Food", amount: 200 });
  await add(user.token, { type: "expense", title: "QA bus", category: "Transport", amount: 100 });
  const res = await call("GET", "/analytics/summary", { token: user.token });
  const food = res.json.categories.find(c => c._id === "Food");
  const transport = res.json.categories.find(c => c._id === "Transport");
  assert.equal(food.value, 500);
  assert.equal(transport.value, 100);
});

// TC39c Monthly series contains current month totals
test("TC39c monthly series includes the seeded current-month totals", async () => {
  const user = await registerUser();
  await add(user.token, { type: "income", title: "QA salary", category: "Salary", amount: 8000 });
  const res = await call("GET", "/analytics/summary", { token: user.token });
  const now = new Date();
  const entry = res.json.monthly.find(x => x._id.year === now.getUTCFullYear() && x._id.month === now.getUTCMonth() + 1 && x._id.type === "income");
  assert.ok(entry, "current month income entry missing");
  assert.equal(entry.total, 8000);
});

// TC36b AI insights require auth
test("TC36b AI insights without token returns 401", async () => {
  const res = await call("POST", "/ai/insights", { body: {} });
  assert.equal(res.status, 401);
});

// TC37 AI insights return usable payload
test("TC37 AI insights returns insights and month data for current user", async () => {
  const user = await registerUser();
  await add(user.token, { type: "expense", title: "QA coffee", category: "Food", amount: 80 });
  const res = await call("POST", "/ai/insights", { token: user.token, body: {} });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.json.insights) ? res.json.insights.length > 0 : Boolean(res.json.insights));
  assert.ok(res.json.data);
  assert.equal(res.json.data.expense, 80);
});

// TC38 Health endpoint
test("TC38 health endpoint returns status ok", async () => {
  const res = await call("GET", "/health");
  assert.equal(res.status, 200);
  assert.equal(res.json.status, "ok");
});
