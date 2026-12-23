"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RefreshCw, ServerCrash } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

/**
 * Route-level error boundary. Must be a Client Component.
 * Receives `error: unknown` and `retry()` from Next.js.
 */
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error &&
    typeof error === "object" &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  return (
    <ErrorState
      tone="rose"
      code="500"
      eyebrow="Something went wrong"
      icon={<ServerCrash className="size-8" strokeWidth={1.8} aria-hidden="true" />}
      title="We hit an unexpected snag"
      description="Our team has been notified and we're looking into it. In most cases, trying again or heading back home gets things working right away."
      footnote={
        <p>
          {digest ? (
            <>
              Error reference:{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                {digest}
              </code>
              .{" "}
            </>
          ) : null}
          Need a hand?{" "}
          <a
            href={`mailto:${siteConfig.contact.supportEmail}`}
            className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
          >
            {siteConfig.contact.supportEmail}
          </a>
        </p>
      }
    >
      <Button
        type="button"
        onClick={() => retry()}
        className="h-12 w-full rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 sm:w-auto"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try again
      </Button>
      <Button
        asChild
        variant="outline"
        className="h-12 w-full rounded-xl border-emerald-200 bg-white px-6 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 sm:w-auto"
      >
        <Link href="/">
          <Home className="size-4" aria-hidden="true" />
          Back to home
        </Link>
      </Button>
    </ErrorState>
  );
}
