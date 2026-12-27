# SpendWise Test Case Catalogue

All automated cases run through the Node.js test suite in `automation/` (see `automation/package.json`). The suite exercises the real Express API with real MongoDB data; no results are recorded until the runner is executed.

| ID | Test case | Preconditions / data | Expected result | Automation file |
|---|---|---|---|---|
| TC01 | Register valid user | Unique email, password >= 8 chars | 201, token and user profile returned | tests/auth.test.js |
| TC02 | Duplicate email | Existing registered email | 409 conflict | tests/auth.test.js |
| TC03 | Invalid email format | Malformed email string | 400 | tests/auth.test.js |
| TC04 | Weak password | Password shorter than 8 | 400 | tests/auth.test.js |
| TC04b | Missing registration fields | Empty JSON body | 400 | tests/auth.test.js |
| TC05 | Valid login | Existing user credentials | 200 and JWT | tests/auth.test.js |
| TC06 | Invalid password | Existing email, wrong password | 401 | tests/auth.test.js |
| TC07 | Empty login fields | Empty JSON body | 401 | tests/auth.test.js |
| TC07b | Unknown email login | Non-existent email | 401 with same message as wrong password | tests/auth.test.js |
| TC08 | Protected route without token | No Authorization header | 401 | tests/auth.test.js |
| TC09 | Get current user | Valid JWT | Own profile, no password field | tests/auth.test.js |
| TC10 | Add expense | Positive expense payload | 201, type expense | tests/transactions.test.js |
| TC11 | Add income | Positive income payload | 201, type income | tests/transactions.test.js |
| TC12 | Zero amount | amount=0 | 400 | tests/transactions.test.js |
| TC13 | Negative amount | amount=-10 | 400 | tests/transactions.test.js |
| TC13b | Non-numeric amount | amount="abc" | 400 | tests/transactions.test.js |
| TC14 | Invalid transaction type | type=transfer | 400 | tests/transactions.test.js |
| TC14b | Missing title | No title field | 400 | tests/transactions.test.js |
| TC14c | Invalid date | date="not-a-date" | 400 | tests/transactions.test.js |
| TC15 | List transactions | Valid JWT | Array containing created items | tests/transactions.test.js |
| TC16 | Search transaction | Unique title marker | Only matching titles returned | tests/transactions.test.js |
| TC17 | Filter by type | type=expense | Expense records only | tests/transactions.test.js |
| TC17b | Filter by category | category=Transport | Matching category only | tests/transactions.test.js |
| TC17c | Invalid type filter | type=transfer query | 400 | tests/transactions.test.js |
| TC18 | Update transaction | Own transaction ID | Updated title and amount returned | tests/transactions.test.js |
| TC19 | Delete transaction | Own transaction ID | 200 and record absent afterwards | tests/transactions.test.js |
| TC20 | Transactions require auth | No token | 401 | tests/transactions.test.js |
| TC21 | Transaction list isolation | Second user token | Other user's record absent | tests/transactions.test.js |
| TC22 | Cross-user delete transaction | Other user's ID | 404 | tests/transactions.test.js |
| TC22b | Update unknown transaction | Non-existent ObjectId | 404 | tests/transactions.test.js |
| TC23 | Create budget | Category and positive limit | 201 with spent/percent/status fields | tests/budgets.test.js |
| TC24 | List budgets | Valid JWT, month param | Array containing created budget | tests/budgets.test.js |
| TC24b | Update existing category budget | Same category re-posted | 200, single budget with new limit | tests/budgets.test.js |
| TC25 | Zero budget limit | limit=0 | 400 | tests/budgets.test.js |
| TC25b | Invalid month format | month="2026-1" | 400 | tests/budgets.test.js |
| TC26 | Budget requires auth | No token | 401 | tests/budgets.test.js |
| TC27 | Budget usage reflects spending | Expenses in budgeted category | Correct spent, percent and ok status | tests/budgets.test.js |
| TC27b | 80% threshold warning | Spending 80-99% of limit | status=warning | tests/budgets.test.js |
| TC27c | Exceeded budget | Spending above limit | status=exceeded | tests/budgets.test.js |
| TC28 | Cross-user budget access | Second user token | List isolation and 404 on delete | tests/budgets.test.js |
| TC28b | Delete own budget | Own budget ID | 200 | tests/budgets.test.js |
| TC29 | Create savings goal | Valid target and saved amount | 201 with returned progress | tests/goals.test.js |
| TC30 | List savings goals | Valid JWT | Array containing created goal | tests/goals.test.js |
| TC31 | Invalid goal payloads | Negative/zero target, negative saved, missing title | 400 for each parameterized case | tests/goals.test.js |
| TC32 | Update saved amount | Existing goal | currentAmount updated | tests/goals.test.js |
| TC32b | Negative saved amount update | currentAmount=-100 | 400 | tests/goals.test.js |
| TC33 | Delete goal | Own goal ID | 200 and record absent afterwards | tests/goals.test.js |
| TC33b | Goals auth and isolation | No token / second user | 401, isolation and 404 | tests/goals.test.js |
| TC34 | Analytics requires auth | No token | 401 | tests/analytics.test.js |
| TC35 | Analytics response structure | Valid JWT | All summary fields present | tests/analytics.test.js |
| TC36 | Dashboard math | Seeded income and expenses | Exact income/expense/balance/savings rate | tests/analytics.test.js |
| TC39b | Spending categories aggregation | Seeded category expenses | Correct per-category totals | tests/analytics.test.js |
| TC39c | Monthly series | Seeded current-month income | Current-month total present in series | tests/analytics.test.js |
| TC36b | AI insights require auth | No token | 401 | tests/analytics.test.js |
| TC37 | AI insights response | Valid JWT, seeded expense | Non-empty insights plus data block | tests/analytics.test.js |
| TC38 | Health endpoint | API running | status=ok | tests/analytics.test.js |
| TC39d | Invalid JWT | Malformed token | 401 | tests/security.test.js |
| TC40 | Malformed auth header | Non-Bearer header | 401 | tests/security.test.js |
| TC41 | Unknown API route | Invalid route | 404 JSON | tests/security.test.js |
| TC42 | Cross-user transaction access | Second user token | Read isolation, update/delete 404 | tests/security.test.js |
| TC42b | Cross-user budget access | Second user token | Write/delete 404, list isolation | tests/security.test.js |
| TC42c | Cross-user goal access | Second user token | Update/delete 404 | tests/security.test.js |
| TC42d | Report/receipt endpoints auth | No token | 401 for monthly, export and receipt parse | tests/security.test.js |
| TC43 | Monthly report structure | Valid JWT | All report fields present | tests/reports.test.js |
| TC43b | Monthly report math and budget statuses | Seeded transactions and budgets | Exact totals; Bills budget exceeded and warned | tests/reports.test.js |
| TC43c | Invalid month query | month=bad | 400 | tests/reports.test.js |
| TC44 | CSV export | Seeded transaction | CSV headers, row and summary totals | tests/reports.test.js |
| TC44b | Excel export | Seeded transaction | Spreadsheet payload with worksheet | tests/reports.test.js |
| TC44c | Unsupported export format | format=pdf | 400 | tests/reports.test.js |
| TC45 | Receipt text parse | Receipt text with total and date | Correct amount, date and merchant | tests/reports.test.js |
| TC45b | Receipt parse validation | Empty text | 400 | tests/reports.test.js |
| TC45c | OCR behaviour | Missing image / unconfigured key | 400 / honest 503 without fake success | tests/reports.test.js |

## Execution record
Executed 27 Dec 2026 against the live backend (Node 24.16.0) and MongoDB Atlas database `spendwise`, using `node --env-file=.env --test tests/*.test.js` from `automation/`. Raw runner output: `automation/reports/run-2026-12-27-rerun.txt`.

- Tests executed: 75 · Passed: 75 · Failed: 0 · Skipped: 0 · Duration: 31.2 s

Defect found and fixed during execution: budget creation accepted a malformed month value `2026-1` (returned 201 instead of 400) because month validation tolerated single-digit months. Fixed in `server/utils/months.js` with a strict `YYYY-MM` regex; the re-run of TC25b then passed. The first run's output, including the genuine failure, is preserved at `automation/reports/run-2026-12-27.txt`. Per-case actual results are recorded in `docs/TEST_EXECUTION_TEMPLATE.csv` (72 catalogue rows covering the 75 executed tests; some rows aggregate parameterized cases such as TC31).
