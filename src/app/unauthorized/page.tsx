import type { Metadata } from "next";
import Link from "next/link";
import { Home, KeyRound } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Unauthorized",
  description:
    "You need to sign in to access this page on EcoCollect.",
};

export default function UnauthorizedPage() {
  return (
    <ErrorState
      tone="amber"
      code="401"
      eyebrow="Unauthorized"
      icon={<KeyRound className="size-8" strokeWidth={1.8} aria-hidden="true" />}
      title="Please sign in to continue"
      description="This page is only available to signed-in EcoCollect members. Sign in with your account and we'll take you straight to the right place."
      footnote={
        <p>
          New to EcoCollect?{" "}
          <Link
            href="/register"
            className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
          >
            Create a free customer account
          </Link>
          .
        </p>
      }
    >
      <Button
        asChild
        className="h-12 w-full rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 sm:w-auto"
      >
        <Link href="/login">
          <KeyRound className="size-4" aria-hidden="true" />
          Sign in
        </Link>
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
