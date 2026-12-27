import { test } from "node:test";
import assert from "node:assert/strict";
import { API_URL, TEST_PASSWORD } from "../config.js";
import { call, registerUser, uniqueEmail } from "../helpers/api.js";

// TC01 Register valid user
test("TC01 register with unique email returns 201, token and user", async () => {
  const email = uniqueEmail("reg");
  const res = await call("POST", "/auth/register", { body: { name: "Valid User", email, password: TEST_PASSWORD } });
  assert.equal(res.status, 201);
  assert.ok(res.json.token);
  assert.equal(res.json.user.email, email);
  assert.ok(res.json.user.id);
});

// TC02 Duplicate email rejected
test("TC02 duplicate email registration returns 409", async () => {
  const user = await registerUser();
  const res = await call("POST", "/auth/register", { body: { name: "Dup", email: user.email, password: TEST_PASSWORD } });
  assert.equal(res.status, 409);
});

// TC03 Invalid email format rejected
test("TC03 invalid email format returns 400", async () => {
  const res = await call("POST", "/auth/register", { body: { name: "Bad", email: "not-an-email", password: TEST_PASSWORD } });
  assert.equal(res.status, 400);
});

// TC04 Weak password rejected
test("TC04 password shorter than 8 characters returns 400", async () => {
  const res = await call("POST", "/auth/register", { body: { name: "Weak", email: uniqueEmail("weak"), password: "123" } });
  assert.equal(res.status, 400);
});

// TC04b Missing registration fields rejected
test("TC04b missing name/email/password returns 400", async () => {
  const res = await call("POST", "/auth/register", { body: {} });
  assert.equal(res.status, 400);
});

// TC05 Valid login
test("TC05 login with correct credentials returns 200 and token", async () => {
  const user = await registerUser();
  const res = await call("POST", "/auth/login", { body: { email: user.email, password: user.password } });
  assert.equal(res.status, 200);
  assert.ok(res.json.token);
  assert.equal(res.json.user.email, user.email);
});

// TC06 Invalid password
test("TC06 login with wrong password returns 401", async () => {
  const user = await registerUser();
  const res = await call("POST", "/auth/login", { body: { email: user.email, password: "WrongPassword1!" } });
  assert.equal(res.status, 401);
});

// TC07 Empty login fields
test("TC07 login with empty body returns 401", async () => {
  const res = await call("POST", "/auth/login", { body: {} });
  assert.equal(res.status, 401);
});

// TC07b Unknown email login fails without leaking account existence
test("TC07b login with unknown email returns 401 and same message as wrong password", async () => {
  const user = await registerUser();
  const wrongPw = await call("POST", "/auth/login", { body: { email: user.email, password: "WrongPassword1!" } });
  const unknown = await call("POST", "/auth/login", { body: { email: uniqueEmail("ghost"), password: TEST_PASSWORD } });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.json.message, wrongPw.json.message);
});

// TC08 /auth/me requires token (this is also the API-level logout check: after the
// client discards its token, every protected call behaves like this one)
test("TC08 GET /auth/me without token returns 401", async () => {
  const res = await call("GET", "/auth/me");
  assert.equal(res.status, 401);
});

// TC09 /auth/me returns current user
test("TC09 GET /auth/me with valid token returns own profile", async () => {
  const user = await registerUser();
  const res = await call("GET", "/auth/me", { token: user.token });
  assert.equal(res.status, 200);
  assert.equal(res.json.user.id, user.userId);
  assert.equal(res.json.user.email, user.email);
  assert.ok(!("password" in res.json.user));
});
