// Central test configuration. Change URLs/credentials here or via environment
// variables without touching test code. Never put real user secrets here.
const env = process.env;

export const API_URL = (env.API_URL || "http://localhost:5000/api").replace(/\/$/, "");
export const TEST_PASSWORD = env.TEST_PASSWORD || "SpendWiseTest!2026";
export const TIMEOUT_MS = Number(env.TIMEOUT_MS || 15000);
