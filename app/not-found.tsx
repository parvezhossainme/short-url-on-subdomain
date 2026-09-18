import Link from "next/link";
import { Link2, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-6 py-24 text-center">
      <span className="animate-rise grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <SearchX aria-hidden="true" className="size-6" />
      </span>
      <h1 className="animate-rise anim-delay-1 mt-6 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Link not found
      </h1>
      <p className="animate-rise anim-delay-2 mt-3 max-w-md text-pretty text-muted-foreground">
        This short link doesn&apos;t exist, or it was removed. Check the code and
        try again.
      </p>
      <Button asChild className="animate-rise anim-delay-3 mt-8 h-11 gap-2 px-5">
        <Link href="/">
          <Link2 aria-hidden="true" className="size-4" />
          Create a short link
        </Link>
      </Button>
    </div>
  );
}
