import { test } from "node:test";
import assert from "node:assert/strict";
import { call, registerUser } from "../helpers/api.js";

const month = () => new Date().toISOString().slice(0, 7);

// TC23 Create budget
test("TC23 create budget returns 201 with usage fields", async () => {
  const user = await registerUser();
  const res = await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 5000, month: month() } });
  assert.equal(res.status, 201);
  assert.ok(res.json._id);
  assert.equal(res.json.limit, 5000);
  assert.ok("spent" in res.json && "percent" in res.json && "status" in res.json);
});

// TC24 List budgets
test("TC24 list budgets returns array with created budget", async () => {
  const user = await registerUser();
  await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 5000, month: month() } });
  const res = await call("GET", "/budgets", { token: user.token, query: { month: month() } });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.json));
  assert.ok(res.json.some(b => b.category === "Food"));
});

// TC24b Update existing category budget returns 200 with new limit
test("TC24b re-posting same category updates limit and returns 200", async () => {
  const user = await registerUser();
  const first = await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 5000, month: month() } });
  assert.equal(first.status, 201);
  const second = await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 7500, month: month() } });
  assert.equal(second.status, 200);
  assert.equal(second.json.limit, 7500);
  const list = await call("GET", "/budgets", { token: user.token, query: { month: month() } });
  assert.equal(list.json.filter(b => b.category === "Food").length, 1);
});

// TC25 Zero budget limit rejected
test("TC25 zero budget limit returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 0 } });
  assert.equal(res.status, 400);
});

// TC25b Invalid month rejected
test("TC25b invalid month format returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 500, month: "2026-1" } });
  assert.equal(res.status, 400);
});

// TC26 Budgets require auth
test("TC26 listing budgets without token returns 401", async () => {
  const res = await call("GET", "/budgets");
  assert.equal(res.status, 401);
});

// TC27 Budget usage reflects spending
test("TC27 budget spent/percent reflect matching expense transactions", async () => {
  const user = await registerUser();
  await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 1000, month: month() } });
  await call("POST", "/transactions", { token: user.token, body: { type: "expense", title: "QA lunch", category: "Food", amount: 250 } });
  await call("POST", "/transactions", { token: user.token, body: { type: "expense", title: "QA dinner", category: "Food", amount: 150 } });
  await call("POST", "/transactions", { token: user.token, body: { type: "expense", title: "QA bus", category: "Transport", amount: 999 } });
  const res = await call("GET", "/budgets", { token: user.token, query: { month: month() } });
  const food = res.json.find(b => b.category === "Food");
  assert.equal(food.spent, 400);
  assert.equal(food.percent, 40);
  assert.equal(food.status, "ok");
});

// TC27b 80% threshold produces warning status
test("TC27b spending 80-99% of limit marks budget as warning", async () => {
  const user = await registerUser();
  await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 1000, month: month() } });
  await call("POST", "/transactions", { token: user.token, body: { type: "expense", title: "QA big shop", category: "Food", amount: 850 } });
  const res = await call("GET", "/budgets", { token: user.token, query: { month: month() } });
  const food = res.json.find(b => b.category === "Food");
  assert.equal(food.status, "warning");
  assert.ok(food.percent >= 80 && food.percent < 100);
});

// TC27c Overspending marks budget as exceeded
test("TC27c spending above limit marks budget as exceeded", async () => {
  const user = await registerUser();
  await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 500, month: month() } });
  await call("POST", "/transactions", { token: user.token, body: { type: "expense", title: "QA overspend", category: "Food", amount: 900 } });
  const res = await call("GET", "/budgets", { token: user.token, query: { month: month() } });
  const food = res.json.find(b => b.category === "Food");
  assert.equal(food.status, "exceeded");
  assert.ok(food.percent >= 100);
});

// TC28 Budget isolation
test("TC28 second user cannot see or delete first user budget", async () => {
  const userA = await registerUser();
  const userB = await registerUser({ name: "Second QA" });
  const created = (await call("POST", "/budgets", { token: userA.token, body: { category: "PrivateQA", limit: 1200, month: month() } })).json;
  const listB = await call("GET", "/budgets", { token: userB.token, query: { month: month() } });
  assert.ok(listB.json.every(b => b._id !== created._id));
  const del = await call("DELETE", `/budgets/${created._id}`, { token: userB.token });
  assert.equal(del.status, 404);
});

// TC28b Delete own budget
test("TC28b delete own budget returns 200", async () => {
  const user = await registerUser();
  const created = (await call("POST", "/budgets", { token: user.token, body: { category: "DeleteQA", limit: 700, month: month() } })).json;
  const res = await call("DELETE", `/budgets/${created._id}`, { token: user.token });
  assert.equal(res.status, 200);
});
