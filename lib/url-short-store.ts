import type { ShortUrl } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import { isReservedCode } from "@/lib/reserved-codes";

export interface ShortUrlEntry {
  code: string;
  targetUrl: string;
  createdAt: string;
  clicks: number;
}

export class ShortUrlError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ShortUrlError";
    this.status = status;
  }
}

const CODE_PATTERN = /^[a-zA-Z0-9_-]{4,32}$/;
const CODE_ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const CODE_LENGTH = 7;
const MAX_CODE_ATTEMPTS = 20;

export function normalizeTargetUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new ShortUrlError("URL is required");
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    return new URL(withProtocol).toString();
  } catch {
    throw new ShortUrlError("Please provide a valid URL");
  }
}

export function validateCustomCode(value: string): string {
  const code = value.trim();

  if (!code) {
    throw new ShortUrlError("Custom code is empty");
  }

  if (!CODE_PATTERN.test(code)) {
    throw new ShortUrlError("Custom code must be 4-32 chars (letters, numbers, _ or -)");
  }

  if (isReservedCode(code)) {
    throw new ShortUrlError("Custom code is reserved");
  }

  return code;
}

function generateCode(): string {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

function hasErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  );
}

function mapDbEntry(entry: ShortUrl): ShortUrlEntry {
  return {
    code: entry.code,
    targetUrl: entry.targetUrl,
    createdAt: entry.createdAt.toISOString(),
    clicks: entry.clicks,
  };
}

export async function createShortUrl(
  targetUrl: string,
  customCode?: string
): Promise<ShortUrlEntry> {
  const normalized = normalizeTargetUrl(targetUrl);
  const requestedCode = customCode?.trim();

  if (requestedCode) {
    const code = validateCustomCode(requestedCode);

    const existing = await prisma.shortUrl.findUnique({
      where: { code },
      select: { code: true },
    });

    if (existing) {
      throw new ShortUrlError("Short code already exists", 409);
    }

    try {
      const entry = await prisma.shortUrl.create({
        data: { code, targetUrl: normalized },
      });
      return mapDbEntry(entry);
    } catch (error) {
      if (hasErrorCode(error, "P2002")) {
        throw new ShortUrlError("Short code already exists", 409);
      }
      throw error;
    }
  }

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const code = generateCode();
    if (isReservedCode(code)) {
      continue;
    }

    try {
      const entry = await prisma.shortUrl.create({
        data: { code, targetUrl: normalized },
      });
      return mapDbEntry(entry);
    } catch (error) {
      if (hasErrorCode(error, "P2002")) {
        continue;
      }
      throw error;
    }
  }

  throw new ShortUrlError("Failed to generate a unique short code", 500);
}

export async function listShortUrls(): Promise<ShortUrlEntry[]> {
  const items = await prisma.shortUrl.findMany({
    orderBy: { createdAt: "desc" },
  });

  return items.map(mapDbEntry);
}

export async function incrementClicks(code: string): Promise<ShortUrlEntry | undefined> {
  try {
    const updated = await prisma.shortUrl.update({
      where: { code },
      data: { clicks: { increment: 1 } },
    });
    return mapDbEntry(updated);
  } catch (error) {
    if (hasErrorCode(error, "P2025")) {
      return undefined;
    }
    throw error;
  }
}
