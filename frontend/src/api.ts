import type { AppSchema } from "./types";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function post(path: string, body: unknown) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    throw new Error(detail.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

export async function generateApp(prompt: string): Promise<AppSchema> {
  const data = await post("/api/generate", { prompt });
  return data.schema;
}

export async function modifyApp(
  schema: AppSchema,
  instruction: string
): Promise<AppSchema> {
  const data = await post("/api/modify", { schema, instruction });
  return data.schema;
}
