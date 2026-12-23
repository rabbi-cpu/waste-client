"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bell,
  BellOff,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Loader2,
  Recycle,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  MarkAllNotificationsReadResponse,
  MarkNotificationReadResponse,
  NotificationItem,
  NotificationsResponse,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

function notificationIcon(type: string) {
  const value = type.toUpperCase();
  if (value.includes("REJECT") || value.includes("CANCEL") || value.includes("FAIL")) {
    return XCircle;
  }
  if (value.includes("APPROV")) return CheckCircle2;
  if (value.includes("SCHEDULE")) return CalendarDays;
  if (value.includes("COLLECT")) return Truck;
  if (value.includes("PAYMENT") || value.includes("PAID")) return CreditCard;
  if (value.includes("RECYCL")) return Recycle;
  return Bell;
}

function NotificationSkeleton() {
  return (
    <div className="space-y-1 p-2" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="flex gap-3 rounded-xl px-2 py-3">
          <Skeleton className="size-9 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-32 rounded-md" />
            <Skeleton className="h-3 w-full rounded-md" />
            <Skeleton className="h-3 w-2/3 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function NotificationBell({ className }: { className?: string }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<NotificationsResponse>("/api/notifications");
        if (cancelled) return;
        setNotifications(response.notifications ?? []);
        setUnreadCount(response.unreadCount ?? 0);
        setLoadedFor(userId);
        setStatus("ready");
        setErrorMessage("");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load your notifications right now.",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey]);

  if (!user) return null;

  const hasLoadedForUser = loadedFor === userId;
  const visibleNotifications = hasLoadedForUser ? notifications : [];
  const visibleUnread = hasLoadedForUser ? unreadCount : 0;
  const viewStatus: LoadStatus = hasLoadedForUser
    ? status
    : status === "error"
      ? "error"
      : "loading";

  const refresh = () => setReloadKey((key) => key + 1);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) refresh();
  };

  const markAsRead = async (notification: NotificationItem) => {
    if (notification.isRead || markingId) return;
    setMarkingId(notification.id);
    try {
      const response = await api.patch<MarkNotificationReadResponse>(
        `/api/notifications/${notification.id}/read`,
      );
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? { ...item, ...(response.notification ?? {}), isRead: true }
            : item,
        ),
      );
      setUnreadCount(response.unreadCount ?? Math.max(0, visibleUnread - 1));
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to mark the notification as read. Please try again.",
      );
    } finally {
      setMarkingId(null);
    }
  };

  const markAllAsRead = async () => {
    if (markingAll || visibleUnread === 0) return;
    setMarkingAll(true);
    try {
      const response = await api.patch<MarkAllNotificationsReadResponse>(
        "/api/notifications/read-all",
      );
      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true })),
      );
      setUnreadCount(response.unreadCount ?? 0);
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to mark notifications as read. Please try again.",
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const badgeLabel = visibleUnread > 99 ? "99+" : String(visibleUnread);

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={
            visibleUnread > 0
              ? `Notifications (${visibleUnread} unread)`
              : "Notifications"
          }
          className={cn(
            "relative size-10 rounded-xl text-slate-600 hover:bg-emerald-50 hover:text-emerald-700",
            className,
          )}
        >
          <Bell className="size-[1.15rem]" aria-hidden="true" />
          {visibleUnread > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[0.62rem] font-bold leading-none text-white ring-2 ring-background"
            >
              {badgeLabel}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        className="w-[min(23rem,calc(100vw-1.5rem))] gap-0 overflow-hidden rounded-2xl bg-white p-0 shadow-xl shadow-emerald-950/10 ring-1 ring-emerald-950/10"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
              <Bell className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight text-slate-900">
                Notifications
              </p>
              <p className="mt-0.5 text-[0.7rem] text-slate-500">
                {visibleUnread > 0
                  ? `${visibleUnread} unread update${visibleUnread === 1 ? "" : "s"}`
                  : "You're all caught up"}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void markAllAsRead()}
            disabled={visibleUnread === 0 || markingAll}
            className="h-8 shrink-0 rounded-lg px-2.5 text-[0.7rem] font-semibold text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
          >
            {markingAll ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCheck className="size-3.5" aria-hidden="true" />
            )}
            Mark all read
          </Button>
        </div>

        <div className="max-h-[22rem] overflow-y-auto overscroll-contain">
          {viewStatus === "loading" ? (
            <NotificationSkeleton />
          ) : viewStatus === "error" ? (
            <div
              role="alert"
              className="flex flex-col items-center px-5 py-8 text-center"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-600/10">
                <AlertCircle className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                Notifications unavailable
              </p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                {errorMessage}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={refresh}
                className="mt-4 h-8 rounded-lg border-emerald-200 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : visibleNotifications.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-9 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                <BellOff className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                No notifications yet
              </p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                Pickup approvals, schedules, payments and recycling updates will
                show up here.
              </p>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div
                  role="status"
                  className="flex items-center justify-between gap-2 border-b border-amber-200/60 bg-amber-50/70 px-4 py-2 text-[0.7rem] text-amber-800"
                >
                  <span>Showing saved notifications — refresh failed.</span>
                  <button
                    type="button"
                    onClick={refresh}
                    className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline"
                  >
                    <RefreshCw className="size-3" aria-hidden="true" />
                    Retry
                  </button>
                </div>
              )}
              <ul className="divide-y divide-border/60">
                {visibleNotifications.map((notification) => {
                  const Icon = notificationIcon(notification.type);
                  const unread = !notification.isRead;
                  return (
                    <li key={notification.id}>
                      <button
                        type="button"
                        onClick={() => void markAsRead(notification)}
                        disabled={!unread || markingId === notification.id}
                        aria-label={
                          unread
                            ? `Mark "${notification.title}" as read`
                            : undefined
                        }
                        className={cn(
                          "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600/30",
                          unread
                            ? "bg-emerald-50/50 hover:bg-emerald-50"
                            : "bg-white",
                          unread ? "cursor-pointer" : "cursor-default",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl ring-1",
                            unread
                              ? "bg-white text-emerald-700 ring-emerald-600/15"
                              : "bg-slate-50 text-slate-400 ring-slate-900/5",
                          )}
                        >
                          {markingId === notification.id ? (
                            <Loader2
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Icon className="size-4" aria-hidden="true" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span
                              className={cn(
                                "text-sm leading-5",
                                unread
                                  ? "font-semibold text-slate-900"
                                  : "font-medium text-slate-700",
                              )}
                            >
                              {notification.title}
                            </span>
                            {unread && (
                              <span
                                aria-hidden="true"
                                className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-500"
                              />
                            )}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-slate-600">
                            {notification.message}
                          </span>
                          <span className="mt-1.5 block text-[0.68rem] font-medium text-slate-400">
                            {formatRelativeTime(notification.createdAt)}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
