import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/backend";

/**
 * POST /api/ai-proxy
 *
 * A server-side proxy for long-running AI endpoints (image-generation-ai,
 * product-content-ai) that forwards requests to the standalone NestJS API
 * resolved via BACKEND_URL (or NEXT_PUBLIC_API_URL).
 *
 * Note: On serverless hosts like Netlify, set NEXT_PUBLIC_API_URL so the
 * browser can call long-running AI endpoints directly without hitting
 * serverless function timeout / payload limits.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const STRIPPED_RESPONSE_HEADERS = new Set([
  "transfer-encoding",
  "connection",
  "keep-alive",
  "content-encoding",
  "content-length",
]);

export async function POST(req: NextRequest) {
  const endpoint = req.nextUrl.searchParams.get("endpoint");

  if (!endpoint) {
    return NextResponse.json(
      { success: false, message: "Missing ?endpoint= query parameter." },
      { status: 400 },
    );
  }

  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const targetUrl = `${getBackendUrl()}${normalizedEndpoint}`;

  try {
    const headers = new Headers();
    req.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower !== "host" && lower !== "connection" && lower !== "content-length") {
        headers.set(key, value);
      }
    });

    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers,
      body: req.body,
      // @ts-ignore – Next.js extended fetch option
      duplex: "half",
      signal: AbortSignal.timeout(110_000),
    });

    const responseHeaders = new Headers();
    upstream.headers.forEach((value, key) => {
      if (!STRIPPED_RESPONSE_HEADERS.has(key.toLowerCase())) {
        responseHeaders.set(key, value);
      }
    });

    return new NextResponse(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch (error: any) {
    console.error(`[ai-proxy] Error proxying to ${targetUrl}:`, error.message);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "AI proxy request failed.",
      },
      { status: 502 },
    );
  }
}
