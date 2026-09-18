import type { Metadata, Viewport } from "next";
import { Exo, JetBrains_Mono } from "next/font/google";
import { Link2 } from "lucide-react";
import type { ReactNode } from "react";

import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

import "./globals.css";

const exo = Exo({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "URL Shortener",
  description: "Create short links on url.parvezhossainme.com",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9fbfa" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1a16" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans", exo.variable, jetbrainsMono.variable)}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
          >
            Skip to content
          </a>

          <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
              <span className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Link2 aria-hidden="true" className="size-4" />
                </span>
                <span className="truncate text-sm font-medium tracking-tight sm:text-[0.95rem]">
                  url.parvezhossainme.com
                </span>
              </span>
              <ThemeToggle />
            </div>
          </header>

          <main id="main" className="flex-1">
            {children}
          </main>

          <footer className="border-t border-border/60 py-7">
            <p className="mx-auto max-w-5xl px-6 text-center text-xs text-muted-foreground">
              Short links for parvezhossainme.com
            </p>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
