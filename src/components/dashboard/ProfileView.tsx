"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Container } from "@/components/layout/Container";
import { DashboardHeader, Panel } from "@/components/dashboard/DashboardKit";
import {
  ErrorPanel,
  Field,
  OUTLINE_BUTTON_CLASS,
  PageHeading,
  PRIMARY_BUTTON_CLASS,
  Spinner,
} from "@/components/dashboard/DashboardUi";
import { useAuth } from "@/components/providers/AuthProvider";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { getInitials } from "@/lib/format";
import {
  getDashboardPath,
  ROLE_LABELS,
  type UserRole,
} from "@/lib/roles";
import {
  IMAGE_ACCEPT_ATTRIBUTE,
  uploadImageFile,
  validateImageFile,
} from "@/lib/uploads";
import { cn } from "@/lib/utils";
import type { ProfileResponse } from "@/types";

type LoadStatus = "loading" | "ready" | "error";
type ProfileUser = ProfileResponse["user"];

const ROLE_ACCESS: Record<UserRole, string> = {
  CUSTOMER:
    "Schedule pickups, track collections and follow your recycling impact.",
  OPERATOR:
    "Manage assigned collections and update pickup status for customers.",
  ADMIN:
    "Oversee users, operators, waste categories and service areas across the platform.",
};

const PHONE_PATTERN = /^[+]?[\d\s\-()]{7,20}$/;

const INPUT_CLASS =
  "h-11 w-full rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400 aria-invalid:ring-rose-400/20";

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function ProfileFormSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading your profile…</span>
      <div className="flex items-center gap-4 rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-600/10">
        <Skeleton className="size-16 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-4 w-40 rounded-md" />
          <Skeleton className="h-3.5 w-52 rounded-md" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-24 rounded-md" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        ))}
        <div className="space-y-2 sm:col-span-2">
          <Skeleton className="h-3 w-20 rounded-md" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2 border-t border-border/70 pt-5">
        <Skeleton className="h-11 w-24 rounded-xl" />
        <Skeleton className="h-11 w-32 rounded-xl" />
      </div>
    </div>
  );
}

/**
 * Loads the signed-in account from `GET /api/profile` so the form always
 * reflects the latest server-side values before editing.
 */
function ProfilePanel() {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<ProfileResponse>("/api/profile");
        if (cancelled) return;
        setProfile(response.user);
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load your profile right now. Please try again.",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  if (status === "loading") return <ProfileFormSkeleton />;

  if (status === "error") {
    return (
      <ErrorPanel
        title="Profile unavailable"
        message={errorMessage}
        onRetry={retry}
      />
    );
  }

  if (!profile) return null;

  return (
    <ProfileEditForm
      profile={profile}
      onProfileUpdated={(updated) => setProfile(updated)}
    />
  );
}

function ProfileEditForm({
  profile,
  onProfileUpdated,
}: {
  profile: ProfileUser;
  onProfileUpdated: (profile: ProfileUser) => void;
}) {
  const { refreshUser } = useAuth();

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [image, setImage] = useState(profile.image ?? "");
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef("");

  useEffect(() => {
    return () => {
      if (previewUrlRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const savedImage = profile.image ?? "";
  const dirty =
    name.trim() !== profile.name.trim() ||
    phone.trim() !== (profile.phone ?? "").trim() ||
    image.trim() !== savedImage.trim() ||
    uploading;

  const clearPreview = () => {
    if (previewUrlRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = "";
    setPreviewUrl("");
  };

  const resetToAccount = () => {
    clearPreview();
    setName(profile.name);
    setPhone(profile.phone ?? "");
    setImage(profile.image ?? "");
    setUploadError("");
    setErrors({});
    setSaved(false);
  };

  const validate = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters long.";
    } else if (trimmedName.length > 100) {
      nextErrors.name = "Name cannot exceed 100 characters.";
    }

    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      nextErrors.phone =
        "Enter a valid phone number (7–20 digits; spaces, dashes, parentheses and an optional leading + are allowed).";
    }

    if (trimmedImage && !isHttpUrl(trimmedImage)) {
      nextErrors.image =
        "Profile photo must be a valid http(s) image link. Upload a new photo or remove it.";
    }

    return nextErrors;
  };

  const handlePhotoSelect = async (file: File | undefined) => {
    if (!file || uploading) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setUploadError(validationError);
      toast.error(validationError);
      return;
    }

    clearPreview();
    const objectUrl = URL.createObjectURL(file);
    previewUrlRef.current = objectUrl;
    setPreviewUrl(objectUrl);
    setUploading(true);
    setUploadError("");
    setErrors((previous) => ({ ...previous, image: "" }));
    setSaved(false);

    try {
      const response = await uploadImageFile(file);
      if (previewUrlRef.current === objectUrl) {
        URL.revokeObjectURL(objectUrl);
        previewUrlRef.current = "";
        setPreviewUrl("");
      }
      setImage(response.url);
      setUploading(false);
      toast.success("Profile photo uploaded. Save changes to apply it.");
    } catch (error) {
      if (previewUrlRef.current === objectUrl) {
        URL.revokeObjectURL(objectUrl);
        previewUrlRef.current = "";
        setPreviewUrl("");
      }
      const message =
        error instanceof ApiError
          ? error.message
          : "We couldn't upload your photo. Please try again.";
      setUploading(false);
      setUploadError(message);
      toast.error(message);
    }
  };

  const handleRemovePhoto = () => {
    if (uploading) return;
    clearPreview();
    setImage("");
    setUploadError("");
    setErrors((previous) => ({ ...previous, image: "" }));
    setSaved(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || uploading) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    setSaved(false);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields before saving.");
      return;
    }

    const payload = {
      name: name.trim(),
      phone: phone.trim() || null,
      image: image.trim() || null,
    };

    setSaving(true);
    try {
      const response = await api.patch<ProfileResponse>("/api/profile", payload);
      await refreshUser();
      if (response.user) {
        onProfileUpdated(response.user);
        setName(response.user.name);
        setPhone(response.user.phone ?? "");
        setImage(response.user.image ?? "");
        clearPreview();
      }
      setUploadError("");
      setSaved(true);
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "We couldn't save your profile right now. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const previewName = name.trim() || profile.name;
  const avatarSrc =
    previewUrl || (image.trim() && isHttpUrl(image.trim()) ? image.trim() : "");
  const hasPhoto = Boolean(avatarSrc);

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex flex-col gap-4 rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-600/10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="relative shrink-0">
            <Avatar className="size-16 ring-2 ring-white shadow-sm">
              {avatarSrc ? (
                <AvatarImage
                  src={avatarSrc}
                  alt={previewName}
                  referrerPolicy="no-referrer"
                />
              ) : null}
              <AvatarFallback className="bg-emerald-600 text-lg font-bold text-white">
                {getInitials(previewName)}
              </AvatarFallback>
            </Avatar>
            {uploading && (
              <span className="absolute inset-0 grid place-items-center rounded-full bg-slate-900/50 text-white">
                <Spinner className="size-5" />
              </span>
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-900">
              {previewName}
            </p>
            <p className="truncate text-sm text-slate-600">{profile.email}</p>
            <div className="mt-1.5">
              <RoleBadge role={profile.role} withDot />
            </div>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-emerald-800">
          <BadgeCheck className="size-4" aria-hidden="true" />
          {ROLE_LABELS[profile.role]} access
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field
          label="Full name"
          htmlFor="profile-name"
          required
          hint="Shown to operators coordinating your pickups."
        >
          <Input
            id="profile-name"
            type="text"
            autoComplete="name"
            value={name}
            maxLength={100}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((previous) => ({ ...previous, name: "" }));
              setSaved(false);
            }}
            aria-invalid={Boolean(errors.name)}
            className={INPUT_CLASS}
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.name}
            </p>
          )}
        </Field>

        <Field
          label="Phone number"
          htmlFor="profile-phone"
          hint="Optional. Used by the operator if there's an issue at pickup."
        >
          <Input
            id="profile-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            maxLength={20}
            placeholder="e.g. +1 (555) 123-4567"
            onChange={(event) => {
              setPhone(event.target.value);
              setErrors((previous) => ({ ...previous, phone: "" }));
              setSaved(false);
            }}
            aria-invalid={Boolean(errors.phone)}
            className={INPUT_CLASS}
          />
          {errors.phone && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.phone}
            </p>
          )}
        </Field>

        <div className="sm:col-span-2">
          <Field
            label="Profile photo"
            htmlFor="profile-photo"
            hint="Optional. JPEG, PNG, WebP or GIF up to 5 MB. Uploaded securely to Cloudinary and applied when you save."
          >
            <div className="rounded-2xl border border-slate-900/5 bg-slate-50/60 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <span className="relative shrink-0">
                  <Avatar className="size-20 ring-2 ring-white shadow-sm">
                    {avatarSrc ? (
                      <AvatarImage
                        src={avatarSrc}
                        alt={`${previewName} profile photo preview`}
                        referrerPolicy="no-referrer"
                      />
                    ) : null}
                    <AvatarFallback className="bg-emerald-600 text-xl font-bold text-white">
                      {hasPhoto ? (
                        getInitials(previewName)
                      ) : (
                        <ImageIcon className="size-7" aria-hidden="true" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                  {uploading && (
                    <span className="absolute inset-0 grid place-items-center rounded-full bg-slate-900/50 text-white">
                      <Spinner className="size-6" />
                    </span>
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {uploading
                      ? "Uploading photo…"
                      : hasPhoto
                        ? previewUrl
                          ? "Previewing new photo"
                          : "Current profile photo"
                        : "No profile photo yet"}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {uploading
                      ? "Please wait while your photo is uploaded."
                      : previewUrl
                        ? "Uploaded. Save changes to keep this photo on your account."
                        : "Upload a square photo so operators and our team can recognise you."}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      id="profile-photo"
                      type="file"
                      accept={IMAGE_ACCEPT_ATTRIBUTE}
                      className="sr-only"
                      onChange={(event) => {
                        const input = event.currentTarget;
                        const file = input.files?.[0];
                        input.value = "";
                        void handlePhotoSelect(file);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploading || saving}
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(OUTLINE_BUTTON_CLASS, "h-10")}
                    >
                      {uploading ? (
                        <>
                          <Spinner />
                          Uploading…
                        </>
                      ) : (
                        <>
                          <Upload className="size-4" aria-hidden="true" />
                          {hasPhoto ? "Change photo" : "Upload photo"}
                        </>
                      )}
                    </Button>
                    {hasPhoto && !uploading && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={saving}
                        onClick={handleRemovePhoto}
                        className="h-10 rounded-xl px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Remove photo
                      </Button>
                    )}
                  </div>

                  {uploadError && (
                    <p
                      role="alert"
                      className="mt-2 text-xs font-medium text-rose-600"
                    >
                      {uploadError}
                    </p>
                  )}
                  {errors.image && (
                    <p className="mt-2 text-xs font-medium text-rose-600">
                      {errors.image}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field
            label="Email address"
            htmlFor="profile-email"
            hint="Your sign-in email is managed by your account and can't be changed here."
          >
            <Input
              id="profile-email"
              type="email"
              value={profile.email}
              readOnly
              disabled
              className={cn(
                INPUT_CLASS,
                "cursor-not-allowed bg-slate-50 text-slate-500",
              )}
            />
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field
            label="Account role"
            hint="Roles are assigned by EcoCollect administrators and can't be changed from this page."
          >
            <div
              id="profile-role"
              className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 shadow-sm"
            >
              <RoleBadge role={profile.role} withDot />
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Read-only
              </span>
            </div>
          </Field>
        </div>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-medium",
            saved ? "text-emerald-700" : "text-slate-500",
          )}
          aria-live="polite"
        >
          {saved && !dirty ? (
            <>
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Your profile is up to date.
            </>
          ) : (
            "Update your details and save to keep your account current."
          )}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={resetToAccount}
            disabled={saving || uploading || !dirty}
            className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-4")}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </Button>
          <Button
            type="submit"
            disabled={saving || uploading || !dirty}
            className={cn(PRIMARY_BUTTON_CLASS, "h-11 px-5")}
          >
            {saving ? (
              <>
                <Spinner />
                Saving…
              </>
            ) : (
              <>
                <Save className="size-4" aria-hidden="true" />
                Save changes
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}

export function ProfileView({ embedded = false }: { embedded?: boolean }) {
  const { user, logout } = useAuth();
  if (!user) return null;

  const dashboardHref = getDashboardPath(user.role);
  const roleLabel = ROLE_LABELS[user.role];

  const headerActions = (
    <>
      <Button asChild className={cn(PRIMARY_BUTTON_CLASS, "h-11 px-5")}>
        <Link href={dashboardHref}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to dashboard
        </Link>
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => void logout()}
        className={cn(
          OUTLINE_BUTTON_CLASS,
          "h-11 border-red-200 px-5 text-red-700 hover:bg-red-50 hover:text-red-800",
        )}
      >
        <LogOut className="size-4" aria-hidden="true" />
        Sign out
      </Button>
    </>
  );

  return (
    <div>
      {embedded ? (
        <div className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <PageHeading
            eyebrow="Account settings"
            icon={UserIcon}
            title="Profile"
            description="Manage the personal details and access level linked to your EcoCollect account."
            actions={headerActions}
          />
        </div>
      ) : (
        <DashboardHeader
          eyebrow="Account"
          icon={<UserIcon className="size-5" aria-hidden="true" />}
          badge={<RoleBadge role={user.role} />}
          title="Your profile"
          description="Update the personal details linked to your EcoCollect account and review your access level."
          actions={headerActions}
        />
      )}

      <Container className="py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          {/* Editable personal information */}
          <Panel
            title="Personal information"
            description="These details identify you across EcoCollect."
            icon={<UserIcon className="size-[1.05rem]" aria-hidden="true" />}
          >
            <ProfilePanel />
          </Panel>

          {/* Access & security */}
          <div className="flex flex-col gap-6">
            <Panel
              title="Access level"
              description={`What ${roleLabel.toLowerCase()} accounts can do.`}
              icon={
                <ShieldCheck
                  className="size-[1.05rem]"
                  aria-hidden="true"
                />
              }
            >
              <div className="rounded-xl bg-emerald-50/60 p-4 ring-1 ring-emerald-600/10">
                <div className="flex flex-wrap items-center gap-2">
                  <RoleBadge role={user.role} withDot />
                  <span className="text-xs font-medium text-slate-500">
                    {dashboardHref}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  {ROLE_ACCESS[user.role]}
                </p>
              </div>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 size-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-xs text-slate-500">Email address</dt>
                    <dd className="mt-0.5 truncate font-medium text-slate-800">
                      {user.email}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 size-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-xs text-slate-500">Phone number</dt>
                    <dd className="mt-0.5 font-medium text-slate-800">
                      {user.phone?.trim() || (
                        <span className="font-normal text-slate-500">
                          Not provided yet
                        </span>
                      )}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ImageIcon
                    className="mt-0.5 size-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-xs text-slate-500">
                      Email verification
                    </dt>
                    <dd className="mt-1">
                      {user.emailVerified ? (
                        <Badge className="h-6 gap-1 rounded-full bg-emerald-50 px-2.5 text-[0.7rem] font-semibold text-emerald-700 ring-1 ring-emerald-600/10">
                          <CheckCircle2
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          Verified
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="h-6 rounded-full bg-slate-100 px-2.5 text-[0.7rem] font-semibold text-slate-600"
                        >
                          Verification pending
                        </Badge>
                      )}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <KeyRound
                    className="mt-0.5 size-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-xs text-slate-500">Account role</dt>
                    <dd className="mt-0.5 font-medium text-slate-800">
                      {roleLabel}
                    </dd>
                  </div>
                </div>
              </dl>

              <Separator className="my-5" />

              <Button
                asChild
                variant="outline"
                className={cn(OUTLINE_BUTTON_CLASS, "w-full")}
              >
                <Link href={dashboardHref}>Open my dashboard</Link>
              </Button>
            </Panel>

            <Panel
              title="Account security"
              description="Your session is protected end to end."
              icon={<Lock className="size-[1.05rem]" aria-hidden="true" />}
            >
              <ul className="space-y-3.5 text-sm">
                <li className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                    <Lock className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-slate-800">
                      Better Auth session
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">
                      Signed in securely with an active session cookie.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                    <KeyRound className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-slate-800">
                      JWT-protected API requests
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">
                      A short-lived token authorizes every call to the EcoCollect
                      API and refreshes automatically.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-slate-800">
                      Role-based access
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">
                      Pages are guarded so you only see what your role allows.
                    </p>
                  </div>
                </li>
              </ul>
            </Panel>
          </div>
        </div>
      </Container>
    </div>
  );
}
