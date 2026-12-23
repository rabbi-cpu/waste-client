"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PaymentVerifyingCard } from "@/components/dashboard/CustomerPaymentsView";
import {
  ErrorPanel,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  Spinner,
} from "@/components/dashboard/DashboardUi";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  CheckoutSessionResponse,
  VerifySessionResponse,
} from "@/types";

/** Suspense fallback for the payment result routes. */
export function PaymentResultSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl p-4 py-10 sm:p-6 lg:p-8">
      <div className="h-72 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

/**
 * Stripe success return URL: `/dashboard/payments/success?session_id=...`.
 * Verifies the checkout session with the backend, which marks the request
 * PAID and records the payment idempotently.
 */
export function PaymentSuccessView() {
  const searchParams = useSearchParams();
  const sessionId = (searchParams.get("session_id") ?? "").trim();

  const [result, setResult] = useState<VerifySessionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const attemptedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    const attemptKey = `${sessionId}:${reloadKey}`;
    if (attemptedRef.current === attemptKey) return;
    attemptedRef.current = attemptKey;

    let cancelled = false;

    (async () => {
      try {
        const response = await api.post<VerifySessionResponse>(
          "/api/payments/verify-session",
          { sessionId },
        );
        if (cancelled) return;
        setResult(response);
        setErrorMessage("");
        toast.success(
          response.message ?? "Payment confirmed. Thank you for recycling!",
        );
      } catch (error) {
        if (cancelled) return;
        const message =
          error instanceof ApiError
            ? error.message
            : "We couldn't confirm your payment status right now.";
        setErrorMessage(message);
        toast.error(message);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId, reloadKey]);

  const retry = () => {
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  if (!sessionId) {
    return (
      <div className="mx-auto w-full max-w-3xl p-4 py-10 sm:p-6 lg:p-8">
        <ErrorPanel
          title="Missing checkout reference"
          message="This payment confirmation link is incomplete. Open your payment history or requests page to see the latest status."
        />
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Button asChild className={PRIMARY_BUTTON_CLASS}>
            <Link href="/dashboard/payments">View payment history</Link>
          </Button>
          <Button asChild variant="outline" className={OUTLINE_BUTTON_CLASS}>
            <Link href="/dashboard/requests">Back to my requests</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="mx-auto w-full max-w-3xl p-4 py-10 sm:p-6 lg:p-8">
        <ErrorPanel
          title="We couldn't confirm your payment"
          message={errorMessage}
          onRetry={retry}
        />
        <p className="mt-4 text-center text-xs leading-5 text-slate-500">
          If you were charged, your payment will still appear in your payment
          history once the provider notifies us.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Button asChild className={PRIMARY_BUTTON_CLASS}>
            <Link href="/dashboard/payments">View payment history</Link>
          </Button>
          <Button asChild variant="outline" className={OUTLINE_BUTTON_CLASS}>
            <Link href="/dashboard/requests">Back to my requests</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto w-full max-w-3xl p-4 py-10 sm:p-6 lg:p-8">
        <PaymentVerifyingCard label="Verifying your payment…" />
      </div>
    );
  }

  const payment = result.payment;
  const request = result.request;
  const requestNumber =
    request?.requestNumber ?? payment?.requestNumber ?? "your request";
  const amount = Number(payment?.amount ?? request?.finalFee ?? 0);
  const requestId =
    request?.id ??
    (typeof payment?.requestId === "string"
      ? payment.requestId
      : payment?.requestId && typeof payment.requestId === "object"
        ? payment.requestId.id
        : null);

  return (
    <div className="mx-auto w-full max-w-3xl p-4 py-10 sm:p-6 lg:p-8">
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-900/5">
        <div className="relative overflow-hidden border-b border-emerald-950/5 bg-gradient-to-b from-emerald-50/90 to-white px-6 py-8 text-center sm:px-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-emerald-200/40 blur-3xl"
          />
          <span className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/25">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </span>
          <p className="relative mt-5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Payment confirmed
          </p>
          <h1 className="relative mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Thank you for recycling!
          </h1>
          <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
            {result.message ??
              `Your payment for request ${requestNumber} was received successfully.`}
          </p>
        </div>

        <dl className="grid gap-4 px-6 py-6 sm:grid-cols-2 sm:px-10">
          <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-900/5">
            <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
              <CreditCard className="size-3.5 text-emerald-600" aria-hidden="true" />
              Amount paid
            </dt>
            <dd className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
              {formatCurrency(amount)}
            </dd>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-900/5">
            <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
              <CalendarDays className="size-3.5 text-emerald-600" aria-hidden="true" />
              Request
            </dt>
            <dd className="mt-1.5 font-mono text-sm font-bold text-slate-900">
              {requestNumber}
            </dd>
            {request?.requestStatus && (
              <dd className="mt-1 text-xs text-slate-500">
                Status: {request.requestStatus.replaceAll("_", " ")}
              </dd>
            )}
          </div>
          {payment?.transactionId && (
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-900/5 sm:col-span-2">
              <dt className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Transaction reference
              </dt>
              <dd className="mt-1.5 break-all font-mono text-xs text-slate-700">
                {payment.transactionId}
              </dd>
              {payment.createdAt && (
                <dd className="mt-1 text-xs text-slate-500">
                  Recorded {formatDateTime(payment.createdAt)}
                </dd>
              )}
            </div>
          )}
        </dl>

        <div className="flex flex-col gap-2.5 border-t border-border/70 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end sm:px-10">
          <Button
            asChild
            variant="outline"
            className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-5")}
          >
            <Link href="/dashboard/payments">Payment history</Link>
          </Button>
          {requestId ? (
            <Button asChild className={cn(PRIMARY_BUTTON_CLASS, "h-11 px-5")}>
              <Link href={`/dashboard/requests/${requestId}`}>
                View Request Details
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <Button asChild className={cn(PRIMARY_BUTTON_CLASS, "h-11 px-5")}>
              <Link href="/dashboard/requests">
                Go to My Requests
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Stripe cancel return URL: `/dashboard/payments/cancel?requestId=...`.
 * No charge was made; the request stays available to pay from My Requests.
 */
export function PaymentCancelView() {
  const searchParams = useSearchParams();
  const requestId = (searchParams.get("requestId") ?? "").trim();

  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  const handleRetryPayment = async () => {
    if (!requestId || paying) return;
    setPaying(true);
    setPayError("");

    try {
      const response = await api.post<CheckoutSessionResponse>(
        "/api/payments/create-checkout-session",
        { requestId },
      );
      if (!response.url) {
        throw new ApiError(
          "The payment provider didn't return a checkout link. Please try again.",
          { status: 502 },
        );
      }
      window.location.assign(response.url);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to start checkout right now. Please try again.";
      setPayError(message);
      toast.error(message);
      setPaying(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl p-4 py-10 sm:p-6 lg:p-8">
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-900/5">
        <div className="px-6 py-8 text-center sm:px-10">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-600/10">
            <XCircle className="size-8" aria-hidden="true" />
          </span>
          <p className="mt-5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-amber-700">
            Checkout cancelled
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            No payment was taken
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
            Your checkout was cancelled before payment completed. Your request
            is still waiting for payment
            {requestId ? (
              <>
                {" "}
                (request reference{" "}
                <span className="font-mono font-semibold text-slate-700">
                  {requestId}
                </span>
                )
              </>
            ) : null}
            , and you can pay any time from My Requests.
          </p>

          <div className="mx-auto mt-6 flex max-w-md items-start gap-2.5 rounded-2xl bg-slate-50 p-4 text-left text-xs leading-5 text-slate-600 ring-1 ring-slate-900/5">
            <ShieldAlert
              className="mt-0.5 size-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <p>
              Nothing has been charged. Use{" "}
              <span className="font-semibold">Retry Payment</span> below or open
              the request in My Requests and select{" "}
              <span className="font-semibold">Pay Now</span>.
            </p>
          </div>

          {payError && (
            <div
              role="alert"
              className="mx-auto mt-4 flex max-w-md items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-xs leading-5 text-rose-800"
            >
              <ShieldAlert
                className="mt-0.5 size-4 shrink-0 text-rose-500"
                aria-hidden="true"
              />
              <p>{payError}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5 border-t border-border/70 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end sm:px-10">
          <Button
            asChild
            variant="outline"
            className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-5")}
          >
            <Link href="/dashboard/payments">Payment history</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-5")}
          >
            <Link href="/dashboard/requests">Back to My Requests</Link>
          </Button>
          {requestId && (
            <Button
              type="button"
              onClick={() => void handleRetryPayment()}
              disabled={paying}
              className={cn(PRIMARY_BUTTON_CLASS, "h-11 px-5")}
            >
              {paying ? (
                <>
                  <Spinner />
                  Opening checkout…
                </>
              ) : (
                <>
                  <CreditCard className="size-4" aria-hidden="true" />
                  Retry Payment
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
        Need help with a payment? Contact EcoCollect support from your profile
        page.
      </p>
    </div>
  );
}
