"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { getOAuthRedirectErrorMessage } from "@/lib/auth-helpers";
import { getDashboardPath } from "@/lib/roles";

/**
 * Landing point for the Google OAuth callback. Resolves the new session,
 * refreshes the profile from `/api/auth/me` and forwards the user to the
 * dashboard that matches their role.
 */
export function OAuthCallback() {
  const router = useRouter();
  const { user, isLoading, refreshUser } = useAuth();
  const handledRef = useRef(false);

  useEffect(() => {
    if (isLoading || handledRef.current) return;

    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");

    if (error) {
      handledRef.current = true;
      toast.error(getOAuthRedirectErrorMessage(error));
      router.replace("/login");
      return;
    }

    if (user) {
      handledRef.current = true;
      toast.success(`Welcome, ${user.name.split(" ")[0]}!`);
      router.replace(getDashboardPath(user.role));
      return;
    }

    // The session atom may still be catching up — resolve the profile directly.
    handledRef.current = true;
    let cancelled = false;

    (async () => {
      const profile = await refreshUser();
      if (cancelled) return;
      if (profile) {
        toast.success(`Welcome, ${profile.name.split(" ")[0]}!`);
        router.replace(getDashboardPath(profile.role));
      } else {
        toast.error("We couldn't complete sign-in. Please try again.");
        router.replace("/login");
      }
    })();

    return () => {
      cancelled = true;
      // If this attempt is cancelled before it can redirect (for example by
      // React Strict Mode's double-invoked effects in development), allow the
      // next effect run to try again.
      handledRef.current = false;
    };
  }, [isLoading, user, refreshUser, router]);

  return (
    <section className="flex min-h-[62vh] items-center justify-center px-4 py-16">
      <div className="flex flex-col items-center text-center" role="status" aria-live="polite">
        <div className="grid size-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
          <Loader2 className="size-8 animate-spin" aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
          Completing sign-in…
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
          Hang tight while we verify your Google account and load your
          EcoCollect profile.
        </p>
      </div>
    </section>
  );
}
