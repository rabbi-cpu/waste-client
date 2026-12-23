import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS, type UserRole } from "@/lib/roles";
import { cn } from "@/lib/utils";

const ROLE_STYLES: Record<UserRole, string> = {
  ADMIN: "border-amber-200 bg-amber-50 text-amber-700",
  OPERATOR: "border-sky-200 bg-sky-50 text-sky-700",
  CUSTOMER: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

export function RoleBadge({
  role,
  className,
  withDot = false,
}: {
  role: UserRole;
  className?: string;
  withDot?: boolean;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-5 gap-1.5 rounded-full border px-2 py-0 text-[0.68rem] font-semibold tracking-wide",
        ROLE_STYLES[role],
        className,
      )}
    >
      {withDot && (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-current opacity-80"
        />
      )}
      {ROLE_LABELS[role]}
    </Badge>
  );
}
