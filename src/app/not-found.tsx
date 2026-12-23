import Link from "next/link";
import { Compass, Home, Recycle } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <ErrorState
      code="404"
      eyebrow="Page not found"
      icon={<Compass className="size-8" strokeWidth={1.8} aria-hidden="true" />}
      title="We couldn't find that page"
      description="The page you're looking for may have been moved, removed or never existed. Let's get you back to something useful."
    >
      <Button
        asChild
        className="h-12 w-full rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 sm:w-auto"
      >
        <Link href="/">
          <Home className="size-4" aria-hidden="true" />
          Back to home
        </Link>
      </Button>
      <Button
        asChild
        variant="outline"
        className="h-12 w-full rounded-xl border-emerald-200 bg-white px-6 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 sm:w-auto"
      >
        <Link href="/waste-categories">
          <Recycle className="size-4" aria-hidden="true" />
          Browse waste categories
        </Link>
      </Button>
    </ErrorState>
  );
}
