import Link from "next/link";
import { Recycle } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  /** `light` renders white text for dark surfaces (e.g. the footer, auth panel). */
  variant?: "default" | "light";
  className?: string;
  /** Hide the "Smart Waste" sub-label for compact spaces. */
  compact?: boolean;
}

export function BrandLogo({
  variant = "default",
  className,
  compact = false,
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href="/"
      aria-label="EcoCollect — home"
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-green-700 text-white shadow-md shadow-emerald-700/25 transition-transform duration-200 group-hover:-translate-y-0.5">
        <Recycle className="size-5" strokeWidth={2.4} aria-hidden="true" />
        <span
          aria-hidden="true"
          className={cn(
            "absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-lime-300 ring-2",
            isLight ? "ring-[#04251c]" : "ring-background",
          )}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[1.2rem] font-bold tracking-tight",
            isLight ? "text-white" : "text-slate-900",
          )}
        >
          Eco
          <span className={isLight ? "text-emerald-300" : "text-emerald-600"}>
            Collect
          </span>
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 text-[0.58rem] font-semibold uppercase tracking-[0.22em]",
              isLight ? "text-emerald-200/70" : "text-slate-400",
            )}
          >
            Smart Waste
          </span>
        )}
      </span>
    </Link>
  );
}
