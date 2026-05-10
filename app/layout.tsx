import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IPLens - IP Info & Risk Check",
  description: "Check IPv4, IPv6, GeoIP, ASN, VPN, proxy, Tor, and risk signals.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
