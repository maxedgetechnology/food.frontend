import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/backend";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const targetUrl = `${getBackendUrl()}/affiliates`;

    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch (err: any) {
    console.error("Error in /api/affiliates proxy route:", err);
    return NextResponse.json(
      { message: err.message || "Database API server unavailable. Please try again later." },
      { status: 502 }
    );
  }
}
