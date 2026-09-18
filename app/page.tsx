"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AlertCircle, ArrowRight, Check, Link2, Loader2, QrCode } from "lucide-react";

import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ShortUrlResult = {
  code: string;
  shortUrl: string;
  targetUrl: string;
};

const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL ?? "").replace(/\/+$/, "");
const BASE_LABEL = BASE_URL.replace(/^https?:\/\//, "");

function classifyError(message: string): "url" | "code" | null {
  if (/code/i.test(message)) {
    return "code";
  }
  if (/url/i.test(message) && !/unable to create/i.test(message)) {
    return "url";
  }
  return null;
}

export default function UrlShortenerPage() {
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [result, setResult] = useState<ShortUrlResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<"url" | "code" | null>(null);
  const [status, setStatus] = useState("");

  const urlRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!result) {
      return;
    }

    let cancelled = false;
    resultHeadingRef.current?.focus();

    void (async () => {
      try {
        await navigator.clipboard.writeText(result.shortUrl);
        if (!cancelled) {
          setStatus("Short link created and copied to your clipboard.");
        }
      } catch {
        if (!cancelled) {
          setStatus("Short link created. Use Copy to copy it.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [result]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError(null);
    setErrorField(null);
    setStatus("");
    setResult(null);

    try {
      const res = await fetch("/api/url-short", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, customCode: customCode.trim() || undefined }),
      });

      const data = (await res.json()) as {
        shortUrl?: string;
        item?: { code?: string; targetUrl?: string };
        error?: string;
      };

      if (!res.ok || !data.shortUrl || !data.item?.code || !data.item.targetUrl) {
        const message = data.error || "Could not create the short link. Try again.";
        const field = classifyError(message);
        setError(message);
        setErrorField(field);
        (field === "code" ? codeRef : urlRef).current?.focus();
        return;
      }

      setUrl("");
      setCustomCode("");
      setResult({
        code: data.item.code,
        shortUrl: data.shortUrl,
        targetUrl: data.item.targetUrl,
      });
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setErrorField(null);
      urlRef.current?.focus();
    } finally {
      setLoading(false);
    }
  }

  const errorIsGeneral = error !== null && errorField === null;
  const urlDescribedBy = errorField === "url" ? "form-error" : undefined;
  const codeDescribedBy =
    errorField === "code" ? "custom-code-hint form-error" : "custom-code-hint";

  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72">
        <div className="mx-auto h-56 w-[46rem] max-w-full rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-5xl px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="animate-rise text-balance text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Make the link short.
          </h1>
          <p className="anim-delay-2 animate-rise mt-4 text-pretty text-base text-muted-foreground sm:text-lg">
            Paste a long URL and get a short one at{" "}
            <span className="font-mono text-[0.92em] font-medium text-foreground">
              url.parvezhossainme.com
            </span>
            .
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="anim-delay-3 animate-rise mx-auto mt-10 max-w-2xl"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="target-url">Long URL</Label>
              <div className="relative">
                <Link2
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  ref={urlRef}
                  id="target-url"
                  name="url"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  enterKeyHint="go"
                  required
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://example.com/a/very/long/path"
                  aria-invalid={errorField === "url"}
                  aria-describedby={urlDescribedBy}
                  className="h-12 ps-10 text-base"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-code">
                Custom code{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <div
                className={
                  "flex items-stretch overflow-hidden rounded-lg border bg-transparent transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 " +
                  (errorField === "code"
                    ? "border-destructive ring-3 ring-destructive/20"
                    : "border-input")
                }
              >
                <span
                  aria-hidden="true"
                  className="hidden select-none items-center border-e border-border/70 bg-muted/50 px-3 font-mono text-sm text-muted-foreground sm:flex"
                >
                  {BASE_LABEL}/
                </span>
                <input
                  ref={codeRef}
                  id="custom-code"
                  name="customCode"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={customCode}
                  onChange={(event) => setCustomCode(event.target.value)}
                  placeholder="my-link-2026"
                  aria-invalid={errorField === "code"}
                  aria-describedby={codeDescribedBy}
                  className="h-11 w-full min-w-0 bg-transparent px-3.5 font-mono text-base outline-none placeholder:font-sans placeholder:text-muted-foreground md:text-sm"
                />
              </div>
              <p id="custom-code-hint" className="text-xs text-muted-foreground">
                4–32 characters · letters, numbers, underscore or hyphen
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="h-12 w-full gap-2 text-base font-semibold transition-transform active:scale-[0.99]"
            >
              {loading ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <ArrowRight aria-hidden="true" className="size-4" />
              )}
              Shorten URL
            </Button>
          </div>

          {error && (
            <p
              id="form-error"
              role={errorIsGeneral ? "alert" : undefined}
              className="animate-shake mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </form>

        <section aria-label="Short link result" className="mx-auto mt-8 max-w-2xl">
          {result ? (
            <div
              key={result.code}
              className="animate-pop rounded-2xl border border-primary/25 bg-card p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Check aria-hidden="true" className="size-4" />
                </span>
                <h2
                  ref={resultHeadingRef}
                  tabIndex={-1}
                  className="scroll-mt-24 text-lg font-medium tracking-tight"
                >
                  Your short link
                </h2>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-start">
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-col gap-2 rounded-xl border border-border bg-background/70 p-2 sm:flex-row sm:items-center sm:ps-3.5">
                    <p className="min-w-0 flex-1 break-all px-1.5 font-mono text-sm leading-relaxed sm:px-0">
                      {result.shortUrl}
                    </p>
                    <CopyButton
                      value={result.shortUrl}
                      className="w-full sm:w-auto"
                      onCopy={(copied) =>
                        setStatus(
                          copied
                            ? "Copied to clipboard."
                            : "Copy failed. Select the link and copy it manually."
                        )
                      }
                    />
                  </div>

                  <p className="truncate text-xs text-muted-foreground">
                    Redirects to{" "}
                    <span className="font-mono text-foreground/80">
                      {result.targetUrl}
                    </span>
                  </p>
                </div>

                <div className="justify-self-center sm:justify-self-end">
                  <div className="rounded-xl border border-border bg-white p-2.5">
                    <Image
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=336x336&data=${encodeURIComponent(result.shortUrl)}`}
                      alt={`QR code that opens ${result.shortUrl}`}
                      width={168}
                      height={168}
                      unoptimized
                      className="size-42"
                    />
                  </div>
                  <p className="mt-2 text-center text-xs text-muted-foreground">
                    Scan to open
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-fade rounded-2xl border border-dashed border-border px-6 py-12 text-center">
              <QrCode aria-hidden="true" className="mx-auto size-6 text-muted-foreground" />
              <p className="mx-auto mt-3 max-w-xs text-sm text-muted-foreground">
                Your short link appears here, with a QR code and a copy button.
              </p>
            </div>
          )}

          <p
            role="status"
            aria-live="polite"
            className="mt-3 min-h-5 text-center text-xs text-muted-foreground"
          >
            {status}
          </p>
        </section>
      </div>
    </div>
  );
}
