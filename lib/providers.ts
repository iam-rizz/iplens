type GeoInfo = {
  country?: string;
  countryCode?: string;
  city?: string;
  region?: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  isp?: string;
  org?: string;
  asn?: string;
};

type RiskInfo = {
  score: number | null;
  level: "Low" | "Medium" | "High" | "Very High" | "Unknown";
  vpn: boolean | null;
  proxy: boolean | null;
  tor: boolean | null;
  hosting: boolean | null;
};

export function riskLevel(score: number | null): RiskInfo["level"] {
  if (score === null) return "Unknown";
  if (score <= 30) return "Low";
  if (score <= 60) return "Medium";
  if (score <= 85) return "High";
  return "Very High";
}

export async function fetchGeo(ip: string): Promise<GeoInfo | null> {
  const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, { next: { revalidate: 21600 } });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data.success) return null;
  return {
    country: data.country,
    countryCode: data.country_code,
    city: data.city,
    region: data.region,
    timezone: data.timezone?.id,
    latitude: data.latitude,
    longitude: data.longitude,
    isp: data.connection?.isp,
    org: data.connection?.org,
    asn: data.connection?.asn ? `AS${data.connection.asn}` : undefined,
  };
}

export async function fetchRisk(ip: string): Promise<RiskInfo> {
  const key = process.env.PROXYCHECK_API_KEY;
  const params = new URLSearchParams({ vpn: "1", asn: "1", risk: "1" });
  if (key) params.set("key", key);

  const res = await fetch(`https://proxycheck.io/v2/${encodeURIComponent(ip)}?${params.toString()}`, { next: { revalidate: 21600 } });
  if (!res.ok) return { score: null, level: "Unknown", vpn: null, proxy: null, tor: null, hosting: null };
  const data = await res.json();
  const row = data[ip];
  if (!row) return { score: null, level: "Unknown", vpn: null, proxy: null, tor: null, hosting: null };

  const score = typeof row.risk === "number" ? row.risk : Number.isFinite(Number(row.risk)) ? Number(row.risk) : null;
  return {
    score,
    level: riskLevel(score),
    vpn: row.vpn === "yes" || row.vpn === true,
    proxy: row.proxy === "yes" || row.proxy === true,
    tor: row.type === "TOR" || row.tor === "yes" || row.tor === true,
    hosting: row.type === "Hosting" || row.provider === "yes",
  };
}
