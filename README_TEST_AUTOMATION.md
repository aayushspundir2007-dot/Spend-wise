# SpendWise Test Automation Guide

The automation suite is written in JavaScript and runs on Node.js (18.20+/20+/22+/24) using the built-in `node:test` runner and global `fetch`. There are no npm dependencies to install and no browser automation in scope.

## Layout
```
automation/
  config.js          # API URL and test credentials (env-overridable)
  helpers/api.js     # HTTP helper + unique user registration
  tests/*.test.js    # Auth, transactions, budgets, goals, analytics, security, reports
  reports/           # redirected output of test runs
```

## Start the application
Terminal 1 (backend): configure `server/.env` (MONGO_URI, JWT_SECRET) then run `npm install` and `npm run dev`.
Terminal 2 (frontend): `npm install` then `npm run dev`.

## Configure the suite
Copy `automation/.env.example` to `automation/.env` and adjust:
```
API_URL=http://localhost:5000/api
TEST_PASSWORD=SpendWiseTest!2026
```

## Run tests
From `automation/`:
```
npm test                 # all suites
npm run test:auth         # single suites by module
npm run test:reports
```
The runner prints pass/fail per test with durations. Redirect to a file for a report:
```
npm test > reports/run.txt
```
Node also emits TAP output; append `--test-reporter=tap` style flags when piping results into other tooling.

## Scope decisions
Selenium/WebDriver UI automation, the Jenkins pipeline and Allure reporting were removed from project scope. Testing is API-level: functional CRUD, validation, analytics math, budget thresholds, monthly reports, exports, receipt parsing, authentication and cross-user isolation. Postman/Newman remains optional; run it with:
```
newman run postman/SpendWise_API_Collection.json -e postman/SpendWise_Environment.json
```

## Test data
Every run registers throwaway users with unique emails against the configured database. Use a dedicated non-production database. Tests only assert on their own users' data; cross-user checks use freshly created second users.
