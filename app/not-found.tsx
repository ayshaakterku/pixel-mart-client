import { Home, LifeBuoy } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <LogoMark className="size-12" />
      <p className="eyebrow mt-8">Error 404</p>
      <h1 className="display-title mt-3">This page wandered off.</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
        The page you are looking for may have been moved, archived, or never existed. Let&apos;s
        get you back to something useful.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <Home className="size-4" />
            Back to home
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/explore">
            <LifeBuoy className="size-4" />
            Explore products
          </Link>
        </Button>
      </div>
    </div>
  );
}
