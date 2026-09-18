"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="relative size-11 rounded-full"
    >
      <Sun
        aria-hidden="true"
        className="size-5 transition-[opacity,transform,filter] duration-200 ease-out dark:scale-0 dark:opacity-0 dark:blur-[2px]"
      />
      <Moon
        aria-hidden="true"
        className="absolute size-5 scale-0 opacity-0 blur-[2px] transition-[opacity,transform,filter] duration-200 ease-out dark:scale-100 dark:opacity-100 dark:blur-[0px]"
      />
    </Button>
  );
}
