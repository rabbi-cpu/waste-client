import type { Metadata } from "next";
import Link from "next/link";
import { Home, ShieldAlert } from "lucide-react";
import { DashboardHomeButton } from "@/components/shared/DashboardHomeButton";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Access Denied",
  description:
    "Your EcoCollect account role doesn't include access to this page.",
};

export default function AccessDeniedPage() {
  return (
    <ErrorState
      tone="rose"
      code="403"
      eyebrow="Access denied"
      icon={<ShieldAlert className="size-8" strokeWidth={1.8} aria-hidden="true" />}
      title="You don't have permission to view this page"
      description="Your account is signed in, but this area is reserved for a different role. Head back to your own dashboard to keep going."
      footnote={
        <p>
          Think this is a mistake? Contact your administrator or email{" "}
          <a
            href="mailto:support@ecocollect.com"
            className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
          >
            support@ecocollect.com
          </a>
          .
        </p>
      }
    >
      <DashboardHomeButton />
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
