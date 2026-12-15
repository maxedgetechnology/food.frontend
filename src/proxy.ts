import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/backend";

const DOMAIN_CACHE_TTL_MS = 60_000;
const domainSlugCache = new Map<string, { slug: string | null; expiresAt: number }>();

const PLATFORM_SUFFIXES = [
  ".my247.food",
  ".my247food.com",
  ".netlify.app",
  ".onrender.com",
  ".vercel.app",
];

const PLATFORM_EXACT_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "my247.food",
  "www.my247.food",
  "my247food.com",
  "www.my247food.com",
]);

function isPlatformHost(hostname: string): boolean {
  if (!hostname) return true;
  if (PLATFORM_EXACT_HOSTS.has(hostname)) return true;
  if (PLATFORM_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) return true;

  const extraHosts = process.env.PLATFORM_HOSTS;
  if (extraHosts) {
    const list = extraHosts
      .split(",")
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
    if (list.includes(hostname)) return true;
  }

  return false;
}

async function resolveSlugForDomain(hostname: string): Promise<string | null> {
  const cleanDomain = hostname.replace(/^www\./, "").replace(/\/$/, "");
  const now = Date.now();
  const cached = domainSlugCache.get(cleanDomain);
  if (cached && cached.expiresAt > now) {
    return cached.slug;
  }

  try {
    const backendUrl = getBackendUrl();
    const res = await fetch(
      `${backendUrl}/website/public?domain=${encodeURIComponent(cleanDomain)}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      },
    );

    if (res.ok) {
      const data = await res.json();
      const slug = typeof data?.slug === "string" && data.slug.trim() ? data.slug.trim() : null;
      domainSlugCache.set(cleanDomain, { slug, expiresAt: now + DOMAIN_CACHE_TTL_MS });
      return slug;
    }

    domainSlugCache.set(cleanDomain, { slug: null, expiresAt: now + 15_000 });
    return null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const rawHost =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const hostname = rawHost.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");

  if (isPlatformHost(hostname)) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  // Never rewrite internal Next.js, API, or dashboard/auth routes
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/support") ||
    pathname.startsWith("/pos")
  ) {
    return NextResponse.next();
  }

  const slug = await resolveSlugForDomain(hostname);
  if (!slug) {
    return NextResponse.next();
  }

  // Already prefixed with the resolved merchant slug
  if (pathname === `/${slug}` || pathname.startsWith(`/${slug}/`)) {
    return NextResponse.next();
  }

  // Transparently rewrite custom-domain root & subpaths to /{slug}...
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${slug}` : `/${slug}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|icons|favicon.ico|manifest.json|sw.js|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)$).*)",
  ],
};
