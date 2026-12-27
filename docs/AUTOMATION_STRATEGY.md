# Test Automation Strategy

## Scope decision
UI-level Selenium/WebDriver automation, the Jenkins pipeline and Allure reporting were removed from this project's scope. The automation focus is the application itself: verifying real backend behaviour over HTTP against real MongoDB data, with a lightweight JavaScript suite that requires no additional tooling.

## Architecture
Node.js is the runner. Tests use the built-in `node:test` framework and global `fetch`, organized per functional area (`auth`, `transactions`, `budgets`, `goals`, `analytics`, `security`, `reports`) under `automation/tests`. Shared configuration lives in `automation/config.js` (API URL, test password, env-overridable) and shared HTTP/registration helpers in `automation/helpers/api.js`. Postman/Newman remains an optional portable API collection.

## Test data strategy
Every test registers a throwaway user with a freshly generated unique email, so runs are order-independent and repeatable. Cross-user isolation tests create a second user on demand. Run only against a dedicated non-production database. The test password is a non-secret placeholder supplied via `automation/.env`.

## What the suite verifies
Functional CRUD for every module, server-side validation boundaries (amounts, types, dates, email format, password strength, month formats), budget usage/threshold/exceeded statuses, analytics math (income, expense, balance, savings rate, category aggregation, monthly series), monthly report structure and math, CSV/Excel export payloads, receipt text parsing, authentication failures (missing/invalid/malformed tokens) and cross-user access denial across transactions, budgets and goals.

## Reliability
Tests are independent, use their own users, and assert exact values rather than only status codes wherever the business rule is deterministic. No test sleeps or depends on shared state. Results are only recorded from actual runner output; nothing is fabricated.

## Reporting
`node --test` prints per-test pass/fail and duration and supports TAP output for tooling. Runs can be redirected into `automation/reports/` as execution evidence.
