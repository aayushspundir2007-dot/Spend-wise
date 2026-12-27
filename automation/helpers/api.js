import { randomUUID } from "node:crypto";
import { API_URL, TEST_PASSWORD } from "../config.js";

export const uniqueEmail = (prefix = "qa") => `${prefix}_${randomUUID().slice(0, 10)}@example.test`;

export async function call(method, path, { token, body, query } = {}) {
  const url = new URL(API_URL + path);
  if (query) for (const [k, v] of Object.entries(query)) url.searchParams.set(k, String(v));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const text = await response.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch { /* non-JSON body (csv/excel) */ }
    return { status: response.status, ok: response.ok, headers: response.headers, text, json };
  } finally {
    clearTimeout(timer);
  }
}

/** Registers a unique throwaway user and returns credentials + token. */
export async function registerUser({ name = "SpendWise QA" } = {}) {
  const email = uniqueEmail("user");
  const res = await call("POST", "/auth/register", { body: { name, email, password: TEST_PASSWORD } });
  if (res.status !== 201) throw new Error(`Test setup failed: registration returned ${res.status} ${res.text}`);
  return { email, password: TEST_PASSWORD, token: res.json.token, userId: res.json.user.id };
}

export const auth = (token) => ({ token });
