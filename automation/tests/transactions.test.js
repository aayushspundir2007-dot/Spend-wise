import { test } from "node:test";
import assert from "node:assert/strict";
import { call, registerUser } from "../helpers/api.js";

const base = { type: "expense", title: "QA grocery", category: "Food", amount: 125.5, note: "auto" };

// TC10 Add expense
test("TC10 add expense returns 201 with expense type", async () => {
  const user = await registerUser();
  const res = await call("POST", "/transactions", { token: user.token, body: base });
  assert.equal(res.status, 201);
  assert.equal(res.json.type, "expense");
  assert.equal(res.json.amount, 125.5);
  assert.ok(res.json._id);
});

// TC11 Add income
test("TC11 add income returns 201 with income type", async () => {
  const user = await registerUser();
  const res = await call("POST", "/transactions", { token: user.token, body: { ...base, type: "income", title: "QA salary", category: "Salary" } });
  assert.equal(res.status, 201);
  assert.equal(res.json.type, "income");
});

// TC12 Zero amount rejected
test("TC12 zero amount returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/transactions", { token: user.token, body: { ...base, amount: 0 } });
  assert.equal(res.status, 400);
});

// TC13 Negative amount rejected
test("TC13 negative amount returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/transactions", { token: user.token, body: { ...base, amount: -10 } });
  assert.equal(res.status, 400);
});

// TC13b Non-numeric amount rejected
test("TC13b non-numeric amount returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/transactions", { token: user.token, body: { ...base, amount: "abc" } });
  assert.equal(res.status, 400);
});

// TC14 Invalid type rejected
test("TC14 invalid transaction type returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/transactions", { token: user.token, body: { ...base, type: "transfer" } });
  assert.equal(res.status, 400);
});

// TC14b Missing title rejected
test("TC14b missing title returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/transactions", { token: user.token, body: { type: "expense", category: "Food", amount: 10 } });
  assert.equal(res.status, 400);
});

// TC14c Invalid date rejected
test("TC14c invalid date returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/transactions", { token: user.token, body: { ...base, date: "not-a-date" } });
  assert.equal(res.status, 400);
});

// TC15 List transactions
test("TC15 list transactions returns an array containing created items", async () => {
  const user = await registerUser();
  await call("POST", "/transactions", { token: user.token, body: base });
  const res = await call("GET", "/transactions", { token: user.token });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.json));
  assert.ok(res.json.length >= 1);
});

// TC16 Search by title
test("TC16 search returns only matching titles", async () => {
  const user = await registerUser();
  const marker = `UniqueSearch${Date.now()}`;
  await call("POST", "/transactions", { token: user.token, body: { ...base, title: marker } });
  await call("POST", "/transactions", { token: user.token, body: { ...base, title: "Other entry" } });
  const res = await call("GET", "/transactions", { token: user.token, query: { search: marker } });
  assert.equal(res.status, 200);
  assert.ok(res.json.length >= 1);
  assert.ok(res.json.every(t => t.title.includes(marker)));
});

// TC17 Filter by type
test("TC17 type filter returns only expense records", async () => {
  const user = await registerUser();
  await call("POST", "/transactions", { token: user.token, body: base });
  await call("POST", "/transactions", { token: user.token, body: { ...base, type: "income", title: "QA salary", category: "Salary" } });
  const res = await call("GET", "/transactions", { token: user.token, query: { type: "expense" } });
  assert.equal(res.status, 200);
  assert.ok(res.json.every(t => t.type === "expense"));
});

// TC17b Filter by category
test("TC17b category filter returns only matching category", async () => {
  const user = await registerUser();
  await call("POST", "/transactions", { token: user.token, body: { ...base, category: "Food" } });
  await call("POST", "/transactions", { token: user.token, body: { ...base, category: "Transport", title: "QA bus pass" } });
  const res = await call("GET", "/transactions", { token: user.token, query: { category: "Transport" } });
  assert.equal(res.status, 200);
  assert.ok(res.json.length >= 1);
  assert.ok(res.json.every(t => t.category === "Transport"));
});

// TC17c Invalid type filter rejected
test("TC17c invalid type query value returns 400", async () => {
  const user = await registerUser();
  const res = await call("GET", "/transactions", { token: user.token, query: { type: "transfer" } });
  assert.equal(res.status, 400);
});

// TC18 Update transaction
test("TC18 update own transaction returns updated fields", async () => {
  const user = await registerUser();
  const created = (await call("POST", "/transactions", { token: user.token, body: base })).json;
  const res = await call("PUT", `/transactions/${created._id}`, { token: user.token, body: { title: "Updated QA title", amount: 200 } });
  assert.equal(res.status, 200);
  assert.equal(res.json.title, "Updated QA title");
  assert.equal(res.json.amount, 200);
});

// TC19 Delete transaction
test("TC19 delete own transaction returns 200 and record disappears", async () => {
  const user = await registerUser();
  const created = (await call("POST", "/transactions", { token: user.token, body: base })).json;
  const del = await call("DELETE", `/transactions/${created._id}`, { token: user.token });
  assert.equal(del.status, 200);
  const list = await call("GET", "/transactions", { token: user.token });
  assert.ok(list.json.every(t => t._id !== created._id));
});

// TC20 Transactions require auth
test("TC20 listing transactions without token returns 401", async () => {
  const res = await call("GET", "/transactions");
  assert.equal(res.status, 401);
});

// TC21 List isolation between users
test("TC21 second user list never contains first user transactions", async () => {
  const userA = await registerUser();
  const userB = await registerUser({ name: "Second QA" });
  const created = (await call("POST", "/transactions", { token: userA.token, body: base })).json;
  const res = await call("GET", "/transactions", { token: userB.token });
  assert.equal(res.status, 200);
  assert.ok(res.json.every(t => t._id !== created._id));
});

// TC22 Cross-user delete returns 404
test("TC22 second user cannot delete first user transaction", async () => {
  const userA = await registerUser();
  const userB = await registerUser({ name: "Second QA" });
  const created = (await call("POST", "/transactions", { token: userA.token, body: base })).json;
  const res = await call("DELETE", `/transactions/${created._id}`, { token: userB.token });
  assert.equal(res.status, 404);
});

// TC22b Update of non-existent transaction returns 404
test("TC22b update unknown transaction id returns 404", async () => {
  const user = await registerUser();
  const res = await call("PUT", "/transactions/000000000000000000000000", { token: user.token, body: { title: "x" } });
  assert.equal(res.status, 404);
});
