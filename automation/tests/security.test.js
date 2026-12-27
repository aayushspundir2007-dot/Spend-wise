import { test } from "node:test";
import assert from "node:assert/strict";
import { API_URL } from "../config.js";
import { call, registerUser } from "../helpers/api.js";

// TC39d Invalid JWT
test("TC39d invalid bearer token returns 401", async () => {
  const res = await call("GET", "/transactions", { token: "invalid.token.value" });
  assert.equal(res.status, 401);
});

// TC40 Malformed Authorization header
test("TC40 non-Bearer authorization header returns 401", async () => {
  const res = await fetch(`${API_URL}/transactions`, {
    method: "GET",
    headers: { Authorization: "NotBearer abc", "Content-Type": "application/json" }
  });
  assert.equal(res.status, 401);
});

// TC41 Unknown route returns 404
test("TC41 unknown api route returns 404 json", async () => {
  const res = await call("GET", "/route-that-does-not-exist");
  assert.equal(res.status, 404);
  assert.ok(res.json.message);
});

// TC42 Cross-user transaction access (read blocked via list isolation, write blocked via 404)
test("TC42 cross-user transaction access is denied", async () => {
  const userA = await registerUser();
  const userB = await registerUser({ name: "Second QA" });
  const created = (await call("POST", "/transactions", { token: userA.token, body: { type: "expense", title: "Private QA", category: "Food", amount: 60 } })).json;
  const read = await call("GET", "/transactions", { token: userB.token });
  assert.ok(read.json.every(t => t._id !== created._id));
  const write = await call("PUT", `/transactions/${created._id}`, { token: userB.token, body: { title: "hacked" } });
  assert.equal(write.status, 404);
  const del = await call("DELETE", `/transactions/${created._id}`, { token: userB.token });
  assert.equal(del.status, 404);
});

// TC42b Cross-user budget access denied
test("TC42b cross-user budget write and delete are denied", async () => {
  const userA = await registerUser();
  const userB = await registerUser({ name: "Second QA" });
  const month = new Date().toISOString().slice(0, 7);
  const created = (await call("POST", "/budgets", { token: userA.token, body: { category: "PrivateQA", limit: 1200, month } })).json;
  const del = await call("DELETE", `/budgets/${created._id}`, { token: userB.token });
  assert.equal(del.status, 404);
  const list = await call("GET", "/budgets", { token: userB.token, query: { month } });
  assert.ok(list.json.every(b => b._id !== created._id));
});

// TC42c Cross-user goal access denied
test("TC42c cross-user goal update and delete are denied", async () => {
  const userA = await registerUser();
  const userB = await registerUser({ name: "Second QA" });
  const created = (await call("POST", "/goals", { token: userA.token, body: { title: "Private QA", targetAmount: 3000, currentAmount: 0 } })).json;
  const put = await call("PUT", `/goals/${created._id}`, { token: userB.token, body: { currentAmount: 9999 } });
  assert.equal(put.status, 404);
  const del = await call("DELETE", `/goals/${created._id}`, { token: userB.token });
  assert.equal(del.status, 404);
});

// TC42d Report endpoints require auth
test("TC42d report and receipt endpoints without token return 401", async () => {
  const report = await call("GET", "/reports/monthly");
  const exportCsv = await call("GET", "/reports/export");
  const receipt = await call("POST", "/receipts/parse", { body: { text: "total 100" } });
  assert.equal(report.status, 401);
  assert.equal(exportCsv.status, 401);
  assert.equal(receipt.status, 401);
});
