const DEFAULT_BASE_URL = "https://url.phme.dev";

export function resolveBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (configured || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

export function buildShortUrl(code: string): string {
  return `${resolveBaseUrl()}/${code}`;
}
