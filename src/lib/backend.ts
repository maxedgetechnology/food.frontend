/**
 * Resolves the upstream NestJS backend base URL at runtime.
 *
 * Priority:
 * 1. BACKEND_URL          — recommended server-side runtime env var (e.g. https://api.yourdomain.com)
 * 2. NEXT_PUBLIC_API_URL  — fallback if only the public URL env var is set
 * 3. http://127.0.0.1:${API_PORT || 8081} — local development fallback
 */
export function getBackendUrl(): string {
  const raw =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    `http://127.0.0.1:${process.env.API_PORT || "8081"}`;

  return raw.trim().replace(/\/+$/, "");
}
