import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCache, setCache } from "@/lib/cache";
import { fetchGeo, fetchRisk } from "@/lib/providers";
import { getClientIp, ipVersion, isPrivateOrLocalIp, isValidIp, normalizeIp } from "@/lib/ip";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ target: z.string().max(64).optional() });

export async function GET(req: NextRequest) {
  const requester = getClientIp(req);
  const limit = rateLimit(`check:${requester}`, 30, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = schema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid query" }, { status: 400 });

  const target = normalizeIp(parsed.data.target || requester);
  if (!isValidIp(target)) return NextResponse.json({ error: "Invalid IPv4/IPv6 address" }, { status: 400 });

  const cached = getCache(`check:${target}`);
  if (cached) return NextResponse.json(cached, { headers: { "X-Cache": "HIT" } });

  const local = isPrivateOrLocalIp(target);
  const unknownRisk = { score: null, level: "Unknown" as const, vpn: null, proxy: null, tor: null, hosting: null };

  const geoResult = local
    ? null
    : await fetchGeo(target).catch(() => null);

  const riskResult = local
    ? unknownRisk
    : await fetchRisk(target).catch(() => unknownRisk);

  const body = {
    ip: target,
    version: ipVersion(target),
    local,
    location: geoResult,
    network: geoResult ? { asn: geoResult.asn, isp: geoResult.isp, org: geoResult.org } : null,
    risk: riskResult,
    sources: local ? [] : ["ipwho.is", "proxycheck.io"],
    disclaimer: "Risk data is based on public IP reputation signals and may be inaccurate. Informational only.",
  };

  setCache(`check:${target}`, body);
  return NextResponse.json(body, { headers: { "X-Cache": "MISS" } });
}
