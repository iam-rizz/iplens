"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Copy, Globe2, Radar, ShieldCheck, Wifi } from "lucide-react";

type CheckResult = {
  ip: string;
  version: string;
  local: boolean;
  location: any;
  network: any;
  risk: { score: number | null; level: string; vpn: boolean | null; proxy: boolean | null; tor: boolean | null; hosting: boolean | null };
  sources: string[];
  disclaimer: string;
};

type SimpleIp = { ip: string; version: string; localhost?: boolean; error?: string };

function badgeColor(level?: string) {
  if (level === "Low") return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
  if (level === "Medium") return "bg-yellow-500/15 text-yellow-300 border-yellow-500/30";
  if (level === "High") return "bg-orange-500/15 text-orange-300 border-orange-500/30";
  if (level === "Very High") return "bg-red-500/15 text-red-300 border-red-500/30";
  return "bg-slate-500/15 text-slate-300 border-slate-500/30";
}

function value(v: unknown) {
  if (v === true) return "Yes";
  if (v === false) return "No";
  if (v === null || v === undefined || v === "") return "Unknown";
  return String(v);
}

function Card({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-border bg-card/80 p-5 shadow-xl shadow-black/10 backdrop-blur"><div className="mb-4 flex items-center gap-2 text-lg font-semibold">{icon}{title}</div>{children}</section>;
}

function Row({ label, val }: { label: string; val: unknown }) {
  return <div className="flex items-center justify-between gap-4 border-b border-border/60 py-2 last:border-b-0"><span className="text-sm text-muted-foreground">{label}</span><span className="text-right text-sm font-medium">{value(val)}</span></div>;
}

export default function Home() {
  const [target, setTarget] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [current, setCurrent] = useState<SimpleIp | null>(null);
  const [ipv4, setIpv4] = useState<SimpleIp | null>(null);
  const [ipv6, setIpv6] = useState<SimpleIp | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function json(url: string) { const r = await fetch(url); if (!r.ok) throw new Error(await r.text()); return r.json(); }
  async function check(ip?: string) {
    setLoading(true); setError("");
    try { setResult(await json(`/api/check${ip ? `?target=${encodeURIComponent(ip)}` : ""}`)); }
    catch (e) { setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    const ipv4Endpoint = process.env.NEXT_PUBLIC_IPV4_ENDPOINT || "http://127.0.0.1:3000/api/ip";
    const ipv6Endpoint = process.env.NEXT_PUBLIC_IPV6_ENDPOINT || "http://[::1]:3000/api/ip";

    json("/api/ip").then(setCurrent).catch(() => setCurrent({ ip: "Unavailable", version: "unknown" }));
    json("/api/check").then(setResult).catch(() => null);
    json(ipv4Endpoint).then(setIpv4).catch(() => setIpv4({ ip: "Not available", version: "IPv4" }));
    json(ipv6Endpoint).then(setIpv6).catch(() => setIpv6({ ip: "Not available", version: "IPv6" }));
  }, []);

  return <main className="min-h-screen bg-[radial-gradient(circle_at_top,#1d4ed833,transparent_38rem)] px-4 py-10">
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div><div className="mb-3 inline-flex rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-sm text-blue-200">IP info + public risk signals</div><h1 className="text-4xl font-bold tracking-tight md:text-6xl">IPLens</h1><p className="mt-3 max-w-2xl text-muted-foreground">Check IPv4, IPv6, location, ASN, VPN, proxy, Tor, hosting, and risk score. Informational only.</p></div>
        <div className="flex w-full gap-2 md:w-auto"><input className="min-w-0 flex-1 rounded-xl border border-border bg-slate-950/70 px-4 py-3 outline-none ring-blue-500/30 focus:ring-4 md:w-80" placeholder="8.8.8.8 or IPv6" value={target} onChange={(e) => setTarget(e.target.value)} /><button onClick={() => check(target || undefined)} disabled={loading} className="rounded-xl bg-blue-500 px-5 py-3 font-semibold text-white hover:bg-blue-400 disabled:opacity-60">{loading ? "Checking..." : "Check"}</button></div>
      </div>

      {error && <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">{error}</div>}

      <div className="mb-6 grid gap-4 md:grid-cols-3"><Card title="Current" icon={<Wifi size={18}/>}><Row label="IP" val={current?.ip}/><Row label="Version" val={current?.version}/></Card><Card title="IPv4 test" icon={<Globe2 size={18}/>}><Row label="IP" val={ipv4?.ip}/><Row label="Version" val={ipv4?.version}/></Card><Card title="IPv6 test" icon={<Globe2 size={18}/>}><Row label="IP" val={ipv6?.ip}/><Row label="Version" val={ipv6?.version}/></Card></div>

      {result && <div className="grid gap-4 lg:grid-cols-2">
        <Card title="IP Overview" icon={<Radar size={18}/>}><Row label="IP Address" val={result.ip}/><Row label="Version" val={result.version}/><Row label="Local/Private" val={result.local}/><button onClick={() => navigator.clipboard.writeText(result.ip)} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"><Copy size={16}/> Copy IP</button></Card>
        <Card title="Risk Signals" icon={<ShieldCheck size={18}/>}><div className={`mb-3 inline-flex rounded-full border px-3 py-1 text-sm ${badgeColor(result.risk.level)}`}>{result.risk.level} • {result.risk.score ?? "?"}/100</div><Row label="VPN" val={result.risk.vpn}/><Row label="Proxy" val={result.risk.proxy}/><Row label="Tor" val={result.risk.tor}/><Row label="Hosting" val={result.risk.hosting}/></Card>
        <Card title="Location" icon={<Globe2 size={18}/>}><Row label="Country" val={result.location?.country}/><Row label="Region" val={result.location?.region}/><Row label="City" val={result.location?.city}/><Row label="Timezone" val={result.location?.timezone}/></Card>
        <Card title="Network" icon={<Wifi size={18}/>}><Row label="ASN" val={result.network?.asn}/><Row label="ISP" val={result.network?.isp}/><Row label="Org" val={result.network?.org}/><Row label="Sources" val={result.sources.join(", ")}/></Card>
        <section className="lg:col-span-2 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-100"><div className="flex gap-2"><AlertTriangle size={20}/><p>{result.disclaimer}</p></div></section>
        <section className="lg:col-span-2 rounded-2xl border border-border bg-card/80 p-5"><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Raw JSON</h2><button onClick={() => navigator.clipboard.writeText(JSON.stringify(result, null, 2))} className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">Copy JSON</button></div><pre className="overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-200">{JSON.stringify(result, null, 2)}</pre></section>
      </div>}
    </div>
  </main>;
}
