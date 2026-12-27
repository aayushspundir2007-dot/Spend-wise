# SpendWise Software Test Plan

## Objective
Verify the SpendWise finance tracker through repeatable API-level automation executed against the real Express backend and MongoDB database, suitable for a B.Tech Test Automation demonstration.

## Scope
In scope: registration/authentication, transactions CRUD with search/filtering, budgets including threshold statuses, savings goals, analytics summary math, monthly reports, CSV/Excel export, receipt parsing/OCR contract, AI insights, health endpoint, input validation, and cross-user data isolation.
Out of scope (removed per project decision): Selenium browser UI automation, Jenkins CI/CD pipeline, Allure reporting.

## Test levels
- Automated API tests: Node.js `node:test` suite in `automation/tests`, executed with `npm test` from `automation/`.
- Optional API collection: Postman/Newman using `postman/` files.
- Manual UI verification of the React frontend is performed when demonstrating the application.

## Environment
Node.js 18.20+ (24 used during development), MongoDB Atlas (dedicated test database), backend at http://localhost:5000, frontend at http://localhost:5173. Configuration via `server/.env` and `automation/.env`.

## Entry criteria
Dependencies installed (`npm install` in `server/`), `.env` files configured with MONGO_URI/JWT_SECRET and API_URL/test password, Atlas network access allows the runner machine, backend started and `/api/health` returns ok.

## Exit criteria
All planned tests executed with genuine runner output; failures triaged against the defect log; no unresolved critical security or data-isolation failure.

## Risks
Atlas/network availability, shared test databases causing dirty data (mitigated by unique per-test users), external AI provider availability (insights tests accept the rules-based fallback), and clock/month-boundary effects around month rollover.

## Deliverables
`docs/TEST_CASES.md` catalogue, `automation/reports/` execution output, `docs/TEST_EXECUTION_TEMPLATE.csv` for recording actual results, and `docs/BUG_REPORT_TEMPLATE.md` for defects.
