import { test } from "node:test";
import assert from "node:assert/strict";
import { call, registerUser } from "../helpers/api.js";

// TC29 Create goal
test("TC29 create savings goal returns 201 with progress defaults", async () => {
  const user = await registerUser();
  const res = await call("POST", "/goals", { token: user.token, body: { title: "QA Fund", targetAmount: 10000, currentAmount: 1000 } });
  assert.equal(res.status, 201);
  assert.equal(res.json.title, "QA Fund");
  assert.equal(res.json.currentAmount, 1000);
});

// TC30 List goals
test("TC30 list goals returns array with created goal", async () => {
  const user = await registerUser();
  await call("POST", "/goals", { token: user.token, body: { title: "QA Fund", targetAmount: 10000, currentAmount: 0 } });
  const res = await call("GET", "/goals", { token: user.token });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.json));
  assert.ok(res.json.some(g => g.title === "QA Fund"));
});

// TC31 Invalid amounts rejected (parameterized)
for (const payload of [
  { label: "negative target", body: { title: "Invalid", targetAmount: -5, currentAmount: 0 } },
  { label: "zero target", body: { title: "Invalid", targetAmount: 0, currentAmount: 0 } },
  { label: "negative saved amount", body: { title: "Invalid", targetAmount: 5000, currentAmount: -1 } },
  { label: "missing title", body: { targetAmount: 5000, currentAmount: 0 } }
]) {
  test(`TC31 reject goal payload: ${payload.label}`, async () => {
    const user = await registerUser();
    const res = await call("POST", "/goals", { token: user.token, body: payload.body });
    assert.equal(res.status, 400);
  });
}

// TC32 Update saved amount
test("TC32 update goal saved amount returns updated value", async () => {
  const user = await registerUser();
  const created = (await call("POST", "/goals", { token: user.token, body: { title: "Update QA", targetAmount: 10000, currentAmount: 0 } })).json;
  const res = await call("PUT", `/goals/${created._id}`, { token: user.token, body: { currentAmount: 2500 } });
  assert.equal(res.status, 200);
  assert.equal(res.json.currentAmount, 2500);
});

// TC32b Update with negative saved amount rejected
test("TC32b updating saved amount to a negative value returns 400", async () => {
  const user = await registerUser();
  const created = (await call("POST", "/goals", { token: user.token, body: { title: "Neg QA", targetAmount: 10000, currentAmount: 0 } })).json;
  const res = await call("PUT", `/goals/${created._id}`, { token: user.token, body: { currentAmount: -100 } });
  assert.equal(res.status, 400);
});

// TC33 Delete goal
test("TC33 delete own goal returns 200 and removes it", async () => {
  const user = await registerUser();
  const created = (await call("POST", "/goals", { token: user.token, body: { title: "Delete QA", targetAmount: 10000, currentAmount: 0 } })).json;
  const res = await call("DELETE", `/goals/${created._id}`, { token: user.token });
  assert.equal(res.status, 200);
  const list = await call("GET", "/goals", { token: user.token });
  assert.ok(list.json.every(g => g._id !== created._id));
});

// TC33b Goals require auth and are user-isolated
test("TC33b goals without token return 401 and are isolated between users", async () => {
  const unauth = await call("GET", "/goals");
  assert.equal(unauth.status, 401);
  const userA = await registerUser();
  const userB = await registerUser({ name: "Second QA" });
  const created = (await call("POST", "/goals", { token: userA.token, body: { title: "Private QA", targetAmount: 3000, currentAmount: 0 } })).json;
  const listB = await call("GET", "/goals", { token: userB.token });
  assert.ok(listB.json.every(g => g._id !== created._id));
  const del = await call("DELETE", `/goals/${created._id}`, { token: userB.token });
  assert.equal(del.status, 404);
});
