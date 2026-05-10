import ipaddr from "ipaddr.js";
import { NextRequest } from "next/server";

const trustedProxyHeaders = process.env.TRUST_PROXY_HEADERS === "true";

export function normalizeIp(ip: string) {
  return ip.trim().replace(/^\[|\]$/g, "").replace(/^::ffff:/, "");
}

export function isValidIp(ip: string) {
  try {
    ipaddr.parse(normalizeIp(ip));
    return true;
  } catch {
    return false;
  }
}

export function ipVersion(ip: string) {
  try {
    return ipaddr.parse(normalizeIp(ip)).kind() === "ipv6" ? "IPv6" : "IPv4";
  } catch {
    return "unknown";
  }
}

export function getClientIp(req: NextRequest) {
  const candidates: string[] = [];

  if (trustedProxyHeaders) {
    const forwarded = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    if (forwarded) candidates.push(forwarded.split(",")[0] ?? "");
    if (realIp) candidates.push(realIp);
  }

  const host = req.headers.get("host") ?? "";
  if (host.includes("[::1]") || host.startsWith("::1")) candidates.push("::1");
  if (host.includes("127.0.0.1")) candidates.push("127.0.0.1");

  for (const item of candidates) {
    const ip = normalizeIp(item);
    if (isValidIp(ip)) return ip;
  }

  return "127.0.0.1";
}

export function isPrivateOrLocalIp(ip: string) {
  try {
    const parsed = ipaddr.parse(normalizeIp(ip));
    const range = parsed.range();
    return ["private", "loopback", "linkLocal", "uniqueLocal", "carrierGradeNat"].includes(range);
  } catch {
    return true;
  }
}
