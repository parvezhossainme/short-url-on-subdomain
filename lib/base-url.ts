export function resolveBaseUrl(fallbackOrigin = ""): string {
  const configured = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  const base = configured ? configured : fallbackOrigin;
  return base.replace(/\/+$/, "");
}

export function buildShortUrl(code: string, fallbackOrigin = ""): string {
  return `${resolveBaseUrl(fallbackOrigin)}/${code}`;
}
