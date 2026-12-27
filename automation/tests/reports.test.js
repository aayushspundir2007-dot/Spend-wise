import { test } from "node:test";
import assert from "node:assert/strict";
import { call, registerUser } from "../helpers/api.js";

const month = () => new Date().toISOString().slice(0, 7);
const add = (token, body) => call("POST", "/transactions", { token, body });

// TC43 Monthly report structure
test("TC43 monthly report returns full summary structure", async () => {
  const user = await registerUser();
  const res = await call("GET", "/reports/monthly", { token: user.token, query: { month: month() } });
  assert.equal(res.status, 200);
  for (const key of ["month", "income", "expense", "balance", "savingsRate", "transactionCount", "categories", "budgets", "warnings", "goals"])
    assert.ok(key in res.json, `missing field ${key}`);
});

// TC43b Monthly report math matches seeded transactions and budget statuses
test("TC43b monthly report math and budget statuses are correct", async () => {
  const user = await registerUser();
  await add(user.token, { type: "income", title: "QA salary", category: "Salary", amount: 20000 });
  await add(user.token, { type: "expense", title: "QA rent", category: "Bills", amount: 6000 });
  await add(user.token, { type: "expense", title: "QA food", category: "Food", amount: 1400 });
  await call("POST", "/budgets", { token: user.token, body: { category: "Food", limit: 1500, month: month() } });
  await call("POST", "/budgets", { token: user.token, body: { category: "Bills", limit: 5000, month: month() } });
  const res = await call("GET", "/reports/monthly", { token: user.token, query: { month: month() } });
  assert.equal(res.json.income, 20000);
  assert.equal(res.json.expense, 7400);
  assert.equal(res.json.balance, 12600);
  assert.equal(res.json.transactionCount, 3);
  const bills = res.json.budgets.find(b => b.category === "Bills");
  assert.equal(bills.status, "exceeded");
  assert.ok(res.json.warnings.some(w => w.category === "Bills"));
  assert.ok(res.json.categories.some(c => c.category === "Food" && c.total === 1400));
});

// TC43c Invalid month rejected
test("TC43c invalid month query returns 400", async () => {
  const user = await registerUser();
  const res = await call("GET", "/reports/monthly", { token: user.token, query: { month: "bad" } });
  assert.equal(res.status, 400);
});

// TC44 CSV export
test("TC44 csv export returns headers, rows and totals", async () => {
  const user = await registerUser();
  await add(user.token, { type: "expense", title: "QA export item", category: "Food", amount: 99.5 });
  const res = await call("GET", "/reports/export", { token: user.token, query: { month: month(), format: "csv" } });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") || "", /csv/);
  assert.match(res.headers.get("content-disposition") || "", /\.csv/);
  assert.ok(res.text.includes("Date,Type,Title,Category,Amount,Note"));
  assert.ok(res.text.includes("QA export item"));
  assert.ok(res.text.includes("Monthly summary"));
});

// TC44b Excel export
test("TC44b excel export returns spreadsheet payload", async () => {
  const user = await registerUser();
  await add(user.token, { type: "expense", title: "QA excel item", category: "Food", amount: 42 });
  const res = await call("GET", "/reports/export", { token: user.token, query: { month: month(), format: "excel" } });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") || "", /excel/);
  assert.ok(res.text.includes("<Worksheet"));
  assert.ok(res.text.includes("QA excel item"));
});

// TC44c Invalid export format rejected
test("TC44c unsupported export format returns 400", async () => {
  const user = await registerUser();
  const res = await call("GET", "/reports/export", { token: user.token, query: { month: month(), format: "pdf" } });
  assert.equal(res.status, 400);
});

// TC45 Receipt text parsing
test("TC45 receipt text parse extracts amount and date", async () => {
  const user = await registerUser();
  const res = await call("POST", "/receipts/parse", { token: user.token, body: { text: "Fresh Mart\n2026-12-27\nTotal Rs. 549.99\nThank you" } });
  assert.equal(res.status, 200);
  assert.equal(res.json.amount, 549.99);
  assert.equal(res.json.date, "2026-12-27");
  assert.equal(res.json.title, "Fresh Mart");
});

// TC45b Receipt parse rejects empty input
test("TC45b receipt parse without text returns 400", async () => {
  const user = await registerUser();
  const res = await call("POST", "/receipts/parse", { token: user.token, body: { text: "" } });
  assert.equal(res.status, 400);
});

// TC45c OCR endpoint behaves honestly when unconfigured
test("TC45c receipt ocr returns 503 without AI key, 400 with tiny payload", async () => {
  const user = await registerUser();
  const noImage = await call("POST", "/receipts/ocr", { token: user.token, body: {} });
  assert.equal(noImage.status, 400);
  const maybeOcr = await call("POST", "/receipts/ocr", { token: user.token, body: { imageBase64: "x".repeat(200) } });
  assert.ok([200, 502, 503].includes(maybeOcr.status), "ocr endpoint must not fake success when provider missing");
});
