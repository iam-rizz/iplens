# IPLens

Modern IP info and public risk signal checker.

## Features

- Current IP check
- IPv4 and IPv6 local test
- Custom IPv4/IPv6 lookup
- GeoIP, ASN, ISP via `ipwho.is`
- VPN/proxy/Tor/hosting/risk via `proxycheck.io`
- In-memory cache
- In-memory rate limit
- Security headers
- No API key exposed to browser

## Local dev

```shell
cp .env.example .env
npm install
npm run dev
```

Open:

```text
http://localhost:3000
http://127.0.0.1:3000/api/ip
http://[::1]:3000/api/ip
```

Localhost result shows loopback IP, not public internet IP.

## Environment

```text
PROXYCHECK_API_KEY=optional_proxycheck_key
TRUST_PROXY_HEADERS=false
```

Production behind Nginx:

```text
TRUST_PROXY_HEADERS=true
```

Only enable `TRUST_PROXY_HEADERS=true` when app is not directly reachable from public internet and only receives traffic from your reverse proxy.

## Production self-host

DNS:

```text
app.example.com   A     your_ipv4
app.example.com   AAAA  your_ipv6
ipv4.example.com  A     your_ipv4
ipv6.example.com  AAAA  your_ipv6
```

Build:

```shell
npm install
npm run build
npm run start
```

Use `deploy/nginx.conf` as reverse proxy example.

## Security notes

- API keys only server-side in `.env`.
- Query validates IPv4/IPv6.
- Rate limit protects free API quota.
- Cache reduces external calls.
- Private/local IP does not call external providers.
- Security headers configured in `next.config.ts` and Nginx example.
- Risk score is informational only; false positives possible.
