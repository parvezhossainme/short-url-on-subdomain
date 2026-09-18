import { notFound, redirect } from "next/navigation";

import { isReservedCode } from "@/lib/reserved-codes";
import { incrementClicks } from "@/lib/url-short-store";

export const dynamic = "force-dynamic";

export default async function ShortUrlRedirectPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  if (isReservedCode(code)) {
    notFound();
  }

  const entry = await incrementClicks(code);

  if (!entry) {
    notFound();
  }

  redirect(entry.targetUrl);
}
