"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Container } from "@/components/layout/Container";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

type ErrorTone = "emerald" | "amber" | "rose";

const TONE_STYLES: Record<
  ErrorTone,
  { iconTile: string; code: string; eyebrow: string; glowA: string; glowB: string }
> = {
  emerald: {
    iconTile:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/15 shadow-emerald-900/5",
    code: "from-emerald-600 via-emerald-500 to-lime-500",
    eyebrow: "text-emerald-700",
    glowA: "bg-emerald-200/45",
    glowB: "bg-lime-200/45",
  },
  amber: {
    iconTile:
      "bg-amber-50 text-amber-700 ring-amber-600/15 shadow-amber-900/5",
    code: "from-amber-500 via-orange-400 to-amber-300",
    eyebrow: "text-amber-700",
    glowA: "bg-amber-200/45",
    glowB: "bg-orange-100/50",
  },
  rose: {
    iconTile: "bg-rose-50 text-rose-700 ring-rose-600/15 shadow-rose-900/5",
    code: "from-rose-600 via-rose-500 to-orange-400",
    eyebrow: "text-rose-700",
    glowA: "bg-rose-200/40",
    glowB: "bg-orange-100/45",
  },
};

interface ErrorStateProps {
  code: string;
  eyebrow: string;
  title: string;
  description: ReactNode;
  /** Rendered icon element (kept as a node so server pages can pass it safely). */
  icon: ReactNode;
  tone?: ErrorTone;
  /** Primary/secondary actions (links or buttons). */
  children?: ReactNode;
  /** Optional helper content shown under the actions. */
  footnote?: ReactNode;
  className?: string;
}

/**
 * Shared, animated illustration used by the 404, 500, 401 and 403 screens.
 */
export function ErrorState({
  code,
  eyebrow,
  title,
  description,
  icon,
  tone = "emerald",
  children,
  footnote,
  className,
}: ErrorStateProps) {
  const styles = TONE_STYLES[tone];

  return (
    <section
      className={cn(
        "relative flex min-h-[72vh] items-center overflow-hidden py-16 sm:py-24",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-emerald [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -left-24 top-10 size-72 rounded-full blur-3xl",
          styles.glowA,
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-20 bottom-0 size-72 rounded-full blur-3xl",
          styles.glowB,
        )}
      />

      <Container className="relative">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto flex max-w-2xl flex-col items-center text-center"
        >
          <div
            className={cn(
              "grid size-16 place-items-center rounded-2xl shadow-lg ring-1",
              styles.iconTile,
            )}
          >
            {icon}
          </div>

          <p
            className={cn(
              "mt-6 text-xs font-semibold uppercase tracking-[0.2em]",
              styles.eyebrow,
            )}
          >
            {eyebrow}
          </p>

          <p
            aria-hidden="true"
            className={cn(
              "mt-1 bg-gradient-to-br bg-clip-text text-7xl font-black leading-none tracking-tighter text-transparent sm:text-8xl",
              styles.code,
            )}
          >
            {code}
          </p>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl">
            {title}
          </h1>

          <div className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            {description}
          </div>

          {children && (
            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              {children}
            </div>
          )}

          <div className="mt-8 text-sm text-slate-500">
            {footnote ?? (
              <p>
                Still stuck?{" "}
                <a
                  href={`mailto:${siteConfig.contact.supportEmail}`}
                  className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
                >
                  {siteConfig.contact.supportEmail}
                </a>
              </p>
            )}
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
