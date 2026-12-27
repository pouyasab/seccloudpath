import { BlockList, isIP } from "node:net";

/**
 * www.seccloudpath.com goes through Cloudflare before Vercel, so the address
 * that connects to Vercel can be Cloudflare's, shared by many visitors.
 * Ranges from https://www.cloudflare.com/ips/ (checked 2026-12-27). If the list
 * gets outdated, visitors from a new range share one limit until it is updated.
 */
const cloudflareRanges = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32"
];

const cloudflare = new BlockList();
for (const range of cloudflareRanges) {
  const [address, prefix] = range.split("/");
  cloudflare.addSubnet(address, Number(prefix), isIP(address) === 6 ? "ipv6" : "ipv4");
}

/**
 * Vercel sets x-real-ip itself, so it cannot be forged there. cf-connecting-ip
 * can be forged by anyone who calls Vercel directly, so it only counts when the
 * connection really comes from Cloudflare.
 *
 * On our own server the app is only reachable through a Cloudflare tunnel. Then
 * no header shows Cloudflare's address, and a visitor can forge x-real-ip and
 * x-forwarded-for, so only cf-connecting-ip counts. Never set
 * TRUST_CLOUDFLARE_TUNNEL where the app can be reached without Cloudflare.
 */
export function getClientIp(headers: Headers): string {
  if (process.env.TRUST_CLOUDFLARE_TUNNEL === "1") {
    const ip = headers.get("cf-connecting-ip") ?? "";
    return isIP(ip) ? ip : "unknown";
  }

  const connecting =
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "";
  const version = isIP(connecting);
  if (!version) return "unknown";

  const visitor = headers.get("cf-connecting-ip") ?? "";
  const viaCloudflare = cloudflare.check(connecting, version === 6 ? "ipv6" : "ipv4");
  return viaCloudflare && isIP(visitor) ? visitor : connecting;
}
