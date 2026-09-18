const RESERVED_CODES = new Set([
  "api",
  "_next",
  "_vercel",
  "well-known",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "icon",
  "apple-icon",
  "opengraph-image",
  "twitter-image",
  "not-found",
  "health",
  "healthz",
]);

export function isReservedCode(code: string): boolean {
  const normalized = code.trim().toLowerCase();
  return normalized.startsWith("_") || RESERVED_CODES.has(normalized);
}
