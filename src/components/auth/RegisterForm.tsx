"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
  Phone,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { GoogleIcon } from "@/components/shared/SocialIcons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import {
  getAuthErrorMessage,
  getOAuthRedirectErrorMessage,
  startGoogleSignIn,
} from "@/lib/auth-helpers";
import { clearTokenCache, ApiError } from "@/lib/api";
import { getFirstName } from "@/lib/format";
import { getDashboardPath } from "@/lib/roles";
import { registerSchema, type RegisterValues } from "@/lib/validations";

export function RegisterForm() {
  const router = useRouter();
  const { user, isLoading: authLoading, refreshUser } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "" },
    mode: "onTouched",
  });

  // Send already-authenticated visitors straight to their dashboard.
  useEffect(() => {
    if (!authLoading && user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [authLoading, user, router]);

  // Surface OAuth errors redirected back to the form (?error=...).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    if (!error) return;
    toast.error(getOAuthRedirectErrorMessage(error));
    params.delete("error");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`,
    );
  }, []);

  const onSubmit = handleSubmit(async (values) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        phone: values.phone.trim(),
      });

      if (result.error) {
        toast.error(
          getAuthErrorMessage(
            result.error,
            "Unable to create your account. Please check your details and try again.",
          ),
        );
        return;
      }

      clearTokenCache();
      const profile = await refreshUser();

      if (!profile) {
        toast.success("Account created! Please sign in to continue.");
        router.replace("/login");
        return;
      }

      toast.success(
        `Welcome to EcoCollect, ${getFirstName(profile.name)}! Your account is ready.`,
      );
      router.replace(getDashboardPath(profile.role));
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Something went wrong while creating your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleGoogle = async () => {
    if (isGoogleLoading || isSubmitting) return;
    setIsGoogleLoading(true);
    const { error } = await startGoogleSignIn();
    if (error) {
      toast.error(error);
      setIsGoogleLoading(false);
    }
  };

  const busy = isSubmitting || isGoogleLoading;

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Get started
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Join EcoCollect to schedule pickups, track collections and start
          recycling smarter — it takes less than a minute.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={() => void handleGoogle()}
        disabled={busy}
        className="h-11 w-full rounded-xl border-border bg-white text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
      >
        {isGoogleLoading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <GoogleIcon className="size-4" />
        )}
        {isGoogleLoading ? "Connecting to Google…" : "Continue with Google"}
      </Button>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        <span className="text-[0.7rem] font-medium uppercase tracking-wider text-slate-400">
          or register with email
        </span>
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-sm font-medium text-slate-700">
            Full name
          </Label>
          <div className="relative">
            <UserIcon
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Jordan Rivera"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              className="h-11 rounded-xl bg-white pl-10 pr-3.5 text-sm shadow-sm"
              {...register("name")}
            />
          </div>
          {errors.name && (
            <p
              id="register-name-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-slate-700">
            Email address
          </Label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
              className="h-11 rounded-xl bg-white pl-10 pr-3.5 text-sm shadow-sm"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p
              id="register-email-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm font-medium text-slate-700">
            Phone number
          </Label>
          <div className="relative">
            <Phone
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+1 (555) 123-4567"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? "register-phone-error" : "register-phone-hint"
              }
              className="h-11 rounded-xl bg-white pl-10 pr-3.5 text-sm shadow-sm"
              {...register("phone")}
            />
          </div>
          {errors.phone ? (
            <p
              id="register-phone-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.phone.message}
            </p>
          ) : (
            <p id="register-phone-hint" className="text-xs text-slate-500">
              We&apos;ll only use this to coordinate your pickups.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="password"
            className="text-sm font-medium text-slate-700"
          >
            Password
          </Label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a strong password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password
                  ? "register-password-error"
                  : "register-password-hint"
              }
              className="h-11 rounded-xl bg-white pl-10 pr-12 text-sm shadow-sm"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p
              id="register-password-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.password.message}
            </p>
          ) : (
            <p id="register-password-hint" className="text-xs text-slate-500">
              Use at least 8 characters.
            </p>
          )}
        </div>

        {/* Public sign-ups are always Customer accounts — no role selector. */}
        <div className="flex gap-2.5 rounded-xl bg-emerald-50/80 p-3.5 text-xs leading-5 text-emerald-900 ring-1 ring-emerald-600/10">
          <Info
            className="mt-0.5 size-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <p>
            New accounts are created as{" "}
            <span className="font-semibold">Customer accounts</span>. Operator
            and administrator access is provisioned separately by the
            EcoCollect team.
          </p>
        </div>

        <Button
          type="submit"
          disabled={busy}
          className="h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <p className="text-center text-xs leading-5 text-slate-500">
          By creating an account you agree to our{" "}
          <Link
            href="/terms"
            className="font-medium text-emerald-700 underline-offset-2 hover:underline"
          >
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-medium text-emerald-700 underline-offset-2 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <p className="mt-7 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-700 underline-offset-4 hover:text-emerald-800 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
