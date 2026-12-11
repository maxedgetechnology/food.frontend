export const DEFAULT_BACKEND_URL = "https://food-api-m1rq.onrender.com";

/**
 * Resolves the upstream NestJS backend base URL at runtime.
 *
 * Priority:
 * 1. BACKEND_URL          — recommended server-side runtime env var
 * 2. NEXT_PUBLIC_API_URL  — fallback if only the public URL env var is set
 * 3. DEFAULT_BACKEND_URL  — deployed Render backend fallback
 */
export function getBackendUrl(): string {
  const raw =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_BACKEND_URL;

  return raw.trim().replace(/\/+$/, "");
}
