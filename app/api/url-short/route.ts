import { NextRequest, NextResponse } from "next/server";

import { buildShortUrl } from "@/lib/base-url";
import { createShortUrl, listShortUrls, ShortUrlError } from "@/lib/url-short-store";

export const dynamic = "force-dynamic";

type CreateRequestBody = {
  url?: string;
  customCode?: string;
};

export async function GET() {
  const items = await listShortUrls();
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  let body: CreateRequestBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body.url !== "string" || !body.url.trim()) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  try {
    const entry = await createShortUrl(body.url, body.customCode);
    const shortUrl = buildShortUrl(entry.code, request.nextUrl.origin);

    return NextResponse.json({ item: entry, shortUrl }, { status: 201 });
  } catch (error) {
    if (error instanceof ShortUrlError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to create short URL", error);
    return NextResponse.json({ error: "Unable to create short URL" }, { status: 500 });
  }
}
