import { NextRequest, NextResponse } from "next/server";
import { getClientIp, ipVersion } from "@/lib/ip";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = rateLimit(`ip:${ip}`, 120, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(Math.ceil((limit.reset - Date.now()) / 1000)) } });
  }

  return NextResponse.json({ ip, version: ipVersion(ip), localhost: ip === "127.0.0.1" || ip === "::1" });
}
