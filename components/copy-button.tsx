"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CopyButtonProps = {
  value: string;
  className?: string;
  onCopy?: (copied: boolean) => void;
};

/**
 * The accessible name stays "Copy link" and the visible label stays "Copy", so
 * nothing announces twice. Confirmation is the icon swap plus whatever the
 * caller renders in its own status region.
 */
export function CopyButton({ value, className, onCopy }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    let ok = false;

    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = false;
    }

    onCopy?.(ok);

    if (!ok) {
      return;
    }

    setCopied(true);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleCopy}
      aria-label="Copy link"
      className={cn(
        "h-11 shrink-0 gap-2 px-3.5",
        copied && "border-primary/40 bg-primary/10 text-primary",
        className
      )}
    >
      <span className="relative size-4" aria-hidden="true">
        <Copy
          className={cn(
            "absolute inset-0 size-4 transition-[opacity,transform,filter] duration-200 ease-out",
            copied && "scale-50 opacity-0 blur-[2px]"
          )}
        />
        <Check
          className={cn(
            "absolute inset-0 size-4 scale-50 opacity-0 blur-[2px] transition-[opacity,transform,filter] duration-200 ease-out",
            copied && "scale-100 opacity-100 blur-[0px]"
          )}
        />
      </span>
      <span className="hidden sm:inline">Copy</span>
    </Button>
  );
}
