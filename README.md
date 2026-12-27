# SpendWise

Full-stack personal finance tracker built with React, Vite, Tailwind CSS, Express, MongoDB Atlas and JWT.

## Requirements
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Optional: OpenAI-compatible API key for AI insights

## 1. Configure MongoDB Atlas
1. Create a free cluster at https://www.mongodb.com/atlas.
2. Create a database user and password.
3. In Network Access, allow your development IP address.
4. Copy the Node.js connection string.
5. Put it in `server/.env` as `MONGO_URI`. Replace `<password>` and the database name.

## 2. Configure and run the backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Backend runs at http://localhost:5000.

## 3. Configure and run the frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL, usually http://localhost:5173.

## 4. AI setup
Add `AI_API_KEY` and optionally `AI_MODEL` to `server/.env`. The AI endpoint uses the OpenAI-compatible Chat Completions API at `AI_BASE_URL`. Without a key, SpendWise returns useful rule-based insights instead.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST/PUT/DELETE /api/transactions` (supports `type`, `category`, `search`, `from`, `to` query filters)
- `GET/POST/DELETE /api/budgets` (responses include `spent`, `percent`, `status` of `ok`/`warning`/`exceeded`)
- `GET/POST/PUT/DELETE /api/goals`
- `GET /api/analytics/summary` (accepts optional `month=YYYY-MM`)
- `POST /api/ai/insights`
- `GET /api/reports/monthly?month=YYYY-MM` (monthly financial report incl. budget warnings and goal progress)
- `GET /api/reports/export?month=YYYY-MM&format=csv|excel`
- `POST /api/receipts/parse` (receipt text extraction) and `POST /api/receipts/ocr` (optional image OCR via AI key)
- `GET /api/health`

All data routes require `Authorization: Bearer <token>`.

## Notes
- Never commit `.env` files or expose your AI API key in frontend code.
- This is an educational starter application. Before production, add rate limiting, email verification, password reset, stronger validation, audit logging, and deployment-specific security settings.


## Test Automation (B.Tech project)
See [README_TEST_AUTOMATION.md](README_TEST_AUTOMATION.md) for the Node.js API test suite setup, optional Postman/Newman execution, and configuration. Test case catalogue: [docs/TEST_CASES.md](docs/TEST_CASES.md).
