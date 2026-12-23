"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ClipboardList,
  Image as ImageIcon,
  Info,
  MapPin,
  Recycle,
  Scale,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { CategoryImage } from "@/components/categories/CategoryImage";
import {
  EmptyPanel,
  ErrorPanel,
  Field,
  LoadingPanel,
  OUTLINE_BUTTON_CLASS,
  PageHeading,
  PRIMARY_BUTTON_CLASS,
  Spinner,
} from "@/components/dashboard/DashboardUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatPricePerKg,
  formatWeight,
  toDateInputValue,
} from "@/lib/format";
import { TIME_SLOTS } from "@/lib/request-status";
import { requestWeight } from "@/lib/request-utils";
import {
  IMAGE_ACCEPT_ATTRIBUTE,
  uploadImageFile,
  validateImageFile,
} from "@/lib/uploads";
import { cn } from "@/lib/utils";
import type {
  AreasResponse,
  CategoriesResponse,
  CollectionRequest,
  RequestResponse,
  ServiceArea,
  WasteCategory,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

interface ItemDetail {
  estimatedWeight: string;
  description: string;
  wasteImage: string;
  previewUrl: string;
  uploading: boolean;
  uploadError: string;
}

const EMPTY_DETAIL: ItemDetail = {
  estimatedWeight: "",
  description: "",
  wasteImage: "",
  previewUrl: "",
  uploading: false,
  uploadError: "",
};

const STEPS = [
  { id: 1, title: "Select Categories", short: "Categories" },
  { id: 2, title: "Estimated Quantity", short: "Quantity" },
  { id: 3, title: "Pickup Information", short: "Pickup info" },
  { id: 4, title: "Review Request", short: "Review" },
  { id: 5, title: "Submit & Confirmation", short: "Submit" },
] as const;

const INPUT_CLASS =
  "h-11 w-full rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400 aria-invalid:ring-rose-400/20";

const TEXTAREA_CLASS =
  "min-h-20 rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400";

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

function getTomorrowDateInput(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toDateInputValue(tomorrow);
}

/** Suspense fallback for the request pickup route. */
export function RequestPickupSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6 lg:p-8">
      <div className="h-6 w-32 animate-pulse rounded-md bg-muted" />
      <div className="mt-3 h-8 w-64 animate-pulse rounded-lg bg-muted" />
      <LoadingPanel rows={5} className="mt-6" />
    </div>
  );
}

function StepIndicator({
  current,
  locked = false,
  onSelect,
}: {
  current: number;
  locked?: boolean;
  onSelect: (step: number) => void;
}) {
  const finished = current > STEPS.length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-emerald-700">
          {finished ? "Complete" : `Step ${current} of ${STEPS.length}`}
        </p>
        <p className="text-sm font-semibold text-slate-900">
          {finished ? "Request submitted" : STEPS[current - 1]?.title}
        </p>
      </div>

      <ol className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-3">
        {STEPS.map((item) => {
          const complete = finished || item.id < current;
          const active = !finished && item.id === current;
          const clickable = !locked && item.id < current;

          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => {
                  if (clickable) onSelect(item.id);
                }}
                aria-current={active ? "step" : undefined}
                aria-label={`Step ${item.id}: ${item.title}${
                  complete ? " (completed)" : active ? " (current)" : ""
                }`}
                className={cn(
                  "group flex w-full flex-col gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40",
                  clickable ? "cursor-pointer" : "cursor-default",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 w-full rounded-full transition-colors",
                    complete || active ? "bg-emerald-500" : "bg-slate-200",
                  )}
                />
                <span className="flex items-center gap-1.5 sm:gap-2">
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full text-[0.65rem] font-bold ring-1 transition-colors",
                      complete
                        ? "bg-emerald-600 text-white ring-emerald-600"
                        : active
                          ? "bg-white text-emerald-700 ring-2 ring-emerald-500"
                          : "bg-white text-slate-400 ring-slate-200",
                    )}
                  >
                    {complete ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : (
                      item.id
                    )}
                  </span>
                  <span
                    className={cn(
                      "hidden truncate text-[0.7rem] font-semibold sm:block",
                      active
                        ? "text-emerald-800"
                        : complete
                          ? "text-slate-700"
                          : "text-slate-400",
                    )}
                  >
                    {item.short}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ReviewTile({
  icon,
  label,
  children,
  className,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/5",
        className,
      )}
    >
      <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
        <span className="text-emerald-600" aria-hidden="true">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="mt-1.5 text-sm leading-6 text-slate-800">{children}</dd>
    </div>
  );
}

export function RequestPickupForm() {
  const searchParams = useSearchParams();
  const requestedCategoryId = (searchParams.get("categoryId") ?? "").trim();

  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [step, setStep] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    requestedCategoryId ? [requestedCategoryId] : [],
  );
  const [details, setDetails] = useState<Record<string, ItemDetail>>({});

  const [pickupAddress, setPickupAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("");
  const [instructions, setInstructions] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<CollectionRequest | null>(
    null,
  );

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const today = toDateInputValue(new Date());
  const tomorrow = getTomorrowDateInput();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [categoriesResponse, areasResponse] = await Promise.all([
          api.get<CategoriesResponse>("/api/public/categories", { auth: false }),
          api.get<AreasResponse>("/api/public/areas", { auth: false }),
        ]);
        if (cancelled) return;
        setCategories(
          (categoriesResponse.categories ?? []).filter(
            (category) => category.isActive !== false,
          ),
        );
        setAreas(
          (areasResponse.areas ?? []).filter((area) => area.isActive !== false),
        );
        setLoadError("");
        setLoadStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setLoadError(
          errorText(
            error,
            "We couldn't load the pickup catalog. Check your connection and try again.",
          ),
        );
        setLoadStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setLoadStatus("loading");
    setLoadError("");
    setReloadKey((key) => key + 1);
  };

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [category.id, category] as const)),
    [categories],
  );

  // Keep only ids that exist in the active catalog (e.g. the query param may
  // reference an inactive or removed category).
  const effectiveSelectedIds = useMemo(
    () => selectedIds.filter((id) => categoryMap.has(id)),
    [selectedIds, categoryMap],
  );

  const selectedCategories = useMemo(
    () =>
      effectiveSelectedIds
        .map((id) => categoryMap.get(id))
        .filter((category): category is WasteCategory => Boolean(category)),
    [effectiveSelectedIds, categoryMap],
  );

  const pricedItems = useMemo(
    () =>
      selectedCategories.map((category) => {
        const detail = details[category.id] ?? EMPTY_DETAIL;
        const parsed = Number(detail.estimatedWeight);
        const weight =
          detail.estimatedWeight.trim() &&
          Number.isFinite(parsed) &&
          parsed > 0
            ? parsed
            : 0;
        return {
          category,
          weight,
          lineTotal: category.pricePerKg * weight,
        };
      }),
    [selectedCategories, details],
  );

  const estimatedTotal = pricedItems.reduce(
    (sum, entry) => sum + entry.lineTotal,
    0,
  );
  const totalEstimatedWeight = pricedItems.reduce(
    (sum, entry) => sum + entry.weight,
    0,
  );

  const selectedArea = areas.find((area) => area.id === areaId);
  const preselectedCategory = requestedCategoryId
    ? categoryMap.get(requestedCategoryId)
    : undefined;

  const getDetail = (categoryId: string): ItemDetail =>
    details[categoryId] ?? EMPTY_DETAIL;

  const updateDetail = (categoryId: string, patch: Partial<ItemDetail>) => {
    setDetails((previous) => ({
      ...previous,
      [categoryId]: {
        ...(previous[categoryId] ?? EMPTY_DETAIL),
        ...patch,
      },
    }));
  };

  const clearError = (key: string) => {
    setErrors((previous) => {
      if (!(key in previous)) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const toggleCategory = (categoryId: string) => {
    const isSelected = effectiveSelectedIds.includes(categoryId);

    if (!isSelected && effectiveSelectedIds.length >= 50) {
      toast.error("You can include up to 50 waste categories per request.");
      return;
    }

    setSelectedIds((previous) =>
      isSelected
        ? previous.filter((id) => id !== categoryId)
        : [...previous, categoryId],
    );
    if (!isSelected) {
      setDetails((previous) =>
        previous[categoryId]
          ? previous
          : { ...previous, [categoryId]: { ...EMPTY_DETAIL } },
      );
    }
    clearError("categories");
  };

  const removeImage = (categoryId: string) => {
    const current = getDetail(categoryId);
    if (current.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(current.previewUrl);
    }
    updateDetail(categoryId, {
      wasteImage: "",
      previewUrl: "",
      uploadError: "",
      uploading: false,
    });
    clearError(`upload-${categoryId}`);
  };

  const handleImageSelect = async (
    categoryId: string,
    file: File | undefined,
  ) => {
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      updateDetail(categoryId, { uploadError: validationError });
      toast.error(validationError);
      return;
    }

    const previousPreview = getDetail(categoryId).previewUrl;
    const objectUrl = URL.createObjectURL(file);
    if (previousPreview.startsWith("blob:")) {
      URL.revokeObjectURL(previousPreview);
    }

    updateDetail(categoryId, {
      previewUrl: objectUrl,
      uploading: true,
      uploadError: "",
      wasteImage: "",
    });
    clearError(`upload-${categoryId}`);

    try {
      const response = await uploadImageFile(file);
      updateDetail(categoryId, {
        wasteImage: response.url,
        previewUrl: response.url,
        uploading: false,
        uploadError: "",
      });
      toast.success("Waste photo uploaded.");
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't upload this photo. Please try again.",
      );
      URL.revokeObjectURL(objectUrl);
      updateDetail(categoryId, {
        uploading: false,
        uploadError: message,
        wasteImage: "",
        previewUrl: previousPreview,
      });
      toast.error(message);
    }
  };

  const validateCategories = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};
    if (effectiveSelectedIds.length === 0) {
      nextErrors.categories = "Select at least one waste category to continue.";
    }
    return nextErrors;
  };

  const validateQuantities = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};
    if (selectedCategories.length === 0) {
      nextErrors.categories = "Select at least one waste category first.";
      return nextErrors;
    }

    for (const category of selectedCategories) {
      const detail = getDetail(category.id);
      const weight = Number(detail.estimatedWeight);

      if (
        !detail.estimatedWeight.trim() ||
        !Number.isFinite(weight) ||
        weight <= 0
      ) {
        nextErrors[`weight-${category.id}`] =
          "Enter an estimated weight greater than 0.";
      }

      if (detail.description.trim().length > 1000) {
        nextErrors[`description-${category.id}`] =
          "Description cannot exceed 1000 characters.";
      }

      if (detail.uploading) {
        nextErrors[`upload-${category.id}`] =
          "Wait for the image upload to finish before continuing.";
      }
    }

    return nextErrors;
  };

  const validatePickup = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};
    const address = pickupAddress.trim();

    if (address.length < 5) {
      nextErrors.address =
        "Enter your full pickup address (at least 5 characters).";
    } else if (address.length > 500) {
      nextErrors.address = "Pickup address cannot exceed 500 characters.";
    }

    if (!areaId) {
      nextErrors.areaId = "Select the service area for this pickup.";
    }

    if (!preferredDate) {
      nextErrors.preferredDate = "Choose a preferred pickup date.";
    } else if (preferredDate <= today) {
      nextErrors.preferredDate = "Choose a future pickup date.";
    }

    if (!preferredTimeSlot) {
      nextErrors.preferredTimeSlot = "Choose a preferred time window.";
    }

    if (instructions.trim().length > 1000) {
      nextErrors.instructions = "Instructions cannot exceed 1000 characters.";
    }

    return nextErrors;
  };

  const validateForStep = (targetStep: number): Record<string, string> => {
    if (targetStep === 1) return validateCategories();
    if (targetStep === 2) return validateQuantities();
    if (targetStep === 3) return validatePickup();
    return {};
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToStep = (target: number) => {
    if (createdRequest || submitting) return;
    if (target < 1 || target > STEPS.length) return;
    setErrors({});
    setSubmitError("");
    setStep(target);
    scrollToTop();
  };

  const handleNext = () => {
    const nextErrors = validateForStep(step);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields before continuing.");
      return;
    }

    setSubmitError("");
    setStep((current) => Math.min(STEPS.length, current + 1));
    scrollToTop();
  };

  const submitRequest = async () => {
    if (submitting) return;

    const combinedErrors = {
      ...validateCategories(),
      ...validateQuantities(),
      ...validatePickup(),
    };
    setErrors(combinedErrors);

    if (Object.keys(combinedErrors).length > 0) {
      const hasStepOneError = Boolean(combinedErrors.categories);
      const hasStepTwoError = Object.keys(combinedErrors).some(
        (key) =>
          key.startsWith("weight-") ||
          key.startsWith("description-") ||
          key.startsWith("upload-"),
      );
      const targetStep = hasStepOneError ? 1 : hasStepTwoError ? 2 : 3;
      setStep(targetStep);
      toast.error("Please fix the highlighted fields before submitting.");
      scrollToTop();
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const payload = {
        items: selectedCategories.map((category) => {
          const detail = getDetail(category.id);
          const description = detail.description.trim();
          return {
            categoryId: category.id,
            estimatedWeight: Number(detail.estimatedWeight),
            ...(description ? { description } : {}),
            ...(detail.wasteImage ? { wasteImage: detail.wasteImage } : {}),
          };
        }),
        pickupAddress: pickupAddress.trim(),
        areaId,
        preferredDate,
        preferredTimeSlot,
        ...(instructions.trim() ? { instructions: instructions.trim() } : {}),
      };

      const response = await api.post<RequestResponse>(
        "/api/customer/requests",
        payload,
      );

      setCreatedRequest(response.request);
      setStep(STEPS.length);
      toast.success(
        response.message ?? "Collection request submitted successfully.",
      );
      scrollToTop();
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't submit your pickup request. Please try again.",
      );
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (createdRequest || submitting) return;
    if (step < STEPS.length) {
      handleNext();
      return;
    }
    void submitRequest();
  };

  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6 lg:p-8">
      <PageHeading
        eyebrow="New collection request"
        icon={Recycle}
        title="Request a waste pickup"
        description="Choose your materials, estimate the quantity, tell us where and when to collect, then review and submit. It only takes a few steps."
        actions={
          <Button asChild variant="outline" className={OUTLINE_BUTTON_CLASS}>
            <Link href="/dashboard/requests">
              <ClipboardList className="size-4" aria-hidden="true" />
              My requests
            </Link>
          </Button>
        }
      />

      {loadStatus === "loading" && <LoadingPanel rows={5} className="mt-6" />}

      {loadStatus === "error" && (
        <ErrorPanel
          className="mt-6"
          title="Pickup form unavailable"
          message={loadError}
          onRetry={retryLoad}
        />
      )}

      {loadStatus === "ready" && categories.length === 0 && (
        <EmptyPanel
          className="mt-6"
          icon={Recycle}
          title="No waste categories are open for pickup"
          description="Our catalog is being updated. Please check back soon or browse the waste categories page for the latest materials."
          action={
            <Button asChild variant="outline" className={OUTLINE_BUTTON_CLASS}>
              <Link href="/waste-categories">Browse waste categories</Link>
            </Button>
          }
        />
      )}

      {loadStatus === "ready" && categories.length > 0 && areas.length === 0 && (
        <EmptyPanel
          className="mt-6"
          icon={MapPin}
          title="No service areas are open right now"
          description="Online pickup scheduling is unavailable until a service area is active. Please check back shortly."
        />
      )}

      {loadStatus === "ready" && categories.length > 0 && areas.length > 0 && (
        <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-7">
          <StepIndicator
            current={createdRequest ? STEPS.length + 1 : step}
            locked={Boolean(createdRequest) || submitting}
            onSelect={goToStep}
          />

          {createdRequest ? (
            <div className="mt-7 overflow-hidden rounded-2xl border border-emerald-600/15 bg-white">
              <div className="relative overflow-hidden border-b border-emerald-950/5 bg-gradient-to-b from-emerald-50/90 to-white px-6 py-9 text-center sm:px-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-emerald-200/40 blur-3xl"
                />
                <span className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/25">
                  <CheckCircle2 className="size-8" aria-hidden="true" />
                </span>
                <p className="relative mt-5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                  Request submitted
                </p>
                <h2 className="relative mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Your pickup request is in!
                </h2>
                <p className="relative mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
                  We&apos;ve received your request and notified our team. Track
                  its progress, pay after collection and follow the recycling
                  summary from My Requests.
                </p>
                <div className="relative mt-5 inline-flex flex-col items-center gap-1 rounded-2xl bg-white px-6 py-3.5 shadow-sm ring-1 ring-emerald-600/15">
                  <span className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    Request number
                  </span>
                  <span className="font-mono text-lg font-bold tracking-tight text-slate-900">
                    {createdRequest.requestNumber}
                  </span>
                </div>
              </div>

              <dl className="grid gap-4 px-6 py-6 sm:grid-cols-3 sm:px-10">
                <ReviewTile
                  icon={<ShieldCheck className="size-3.5" />}
                  label="Estimated fee"
                >
                  <span className="text-lg font-bold tracking-tight text-emerald-800">
                    {formatCurrency(createdRequest.estimatedFee)}
                  </span>
                  <span className="block text-xs text-slate-500">
                    Final fee confirmed after weighing
                  </span>
                </ReviewTile>
                <ReviewTile
                  icon={<Scale className="size-3.5" />}
                  label="Estimated weight"
                >
                  {formatWeight(requestWeight(createdRequest, "estimated"))}
                  <span className="block text-xs text-slate-500">
                    {createdRequest.items.length}{" "}
                    {createdRequest.items.length === 1
                      ? "material"
                      : "materials"}
                  </span>
                </ReviewTile>
                <ReviewTile
                  icon={<CalendarDays className="size-3.5" />}
                  label="Preferred pickup"
                >
                  {formatDate(createdRequest.preferredDate)}
                  <span className="block text-xs text-slate-500">
                    {createdRequest.preferredTimeSlot}
                  </span>
                </ReviewTile>
              </dl>

              <div className="flex flex-col gap-2.5 border-t border-border/70 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end sm:px-10">
                <Button
                  asChild
                  variant="outline"
                  className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-5")}
                >
                  <Link href="/dashboard/requests">Go to My Requests</Link>
                </Button>
                <Button asChild className={cn(PRIMARY_BUTTON_CLASS, "h-11 px-5")}>
                  <Link href={`/dashboard/requests/${createdRequest.id}`}>
                    View Request
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleFormSubmit}
              noValidate
              className="mt-7"
            >
              {/* Step 1: Select waste categories */}
              {step === 1 && (
                <section aria-labelledby="step-1-heading">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h2
                        id="step-1-heading"
                        className="text-lg font-semibold tracking-tight text-slate-900"
                      >
                        Select waste categories
                      </h2>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        Choose one or more materials for this pickup. You can
                        set a separate weight, description and photo for each
                        category next.
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/10">
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      {effectiveSelectedIds.length} selected
                    </span>
                  </div>

                  {preselectedCategory && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-600/15 bg-emerald-50/60 px-4 py-3 text-xs leading-5 text-emerald-800">
                      <Info
                        className="mt-0.5 size-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <p>
                        We&apos;ve pre-selected{" "}
                        <span className="font-semibold">
                          {preselectedCategory.name}
                        </span>{" "}
                        from your catalog selection. Add or remove categories
                        before continuing.
                      </p>
                    </div>
                  )}

                  <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {categories.map((category) => {
                      const selected = effectiveSelectedIds.includes(
                        category.id,
                      );
                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => toggleCategory(category.id)}
                          aria-pressed={selected}
                          className={cn(
                            "group flex h-full flex-col overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
                            selected
                              ? "ring-2 ring-emerald-500"
                              : "ring-slate-900/5 hover:ring-emerald-600/20",
                          )}
                        >
                          <div className="relative">
                            <CategoryImage
                              src={category.image}
                              alt={`${category.name} waste category`}
                              className="h-32 w-full sm:h-36"
                              iconClassName="size-10"
                              imageClassName="group-hover:scale-105"
                            />
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full border shadow-sm transition-colors",
                                selected
                                  ? "border-emerald-600 bg-emerald-600 text-white"
                                  : "border-white/70 bg-white/90 text-transparent",
                              )}
                            >
                              <Check className="size-3.5" />
                            </span>
                            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[0.68rem] font-semibold text-emerald-800 shadow-sm">
                              {formatPricePerKg(category.pricePerKg)}
                            </span>
                          </div>
                          <div className="flex flex-1 flex-col p-4">
                            <h3 className="text-sm font-semibold text-slate-900">
                              {category.name}
                            </h3>
                            <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">
                              {category.description?.trim() ||
                                "Accepted at our certified recycling partners."}
                            </p>
                            {(category.examples ?? []).length > 0 && (
                              <p className="mt-2 line-clamp-1 text-[0.7rem] text-slate-400">
                                Examples:{" "}
                                {(category.examples ?? []).slice(0, 3).join(", ")}
                              </p>
                            )}
                            <span
                              className={cn(
                                "mt-3 inline-flex items-center gap-1.5 text-[0.7rem] font-semibold",
                                selected
                                  ? "text-emerald-700"
                                  : "text-slate-500 group-hover:text-emerald-700",
                              )}
                            >
                              {selected ? (
                                <>
                                  <Check
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  Selected
                                </>
                              ) : (
                                "Click to select"
                              )}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {errors.categories && (
                    <p
                      role="alert"
                      className="mt-4 flex items-center gap-1.5 text-xs font-medium text-rose-600"
                    >
                      <AlertCircle
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      {errors.categories}
                    </p>
                  )}
                </section>
              )}

              {/* Step 2: Estimated waste quantity */}
              {step === 2 && (
                <section aria-labelledby="step-2-heading">
                  <h2
                    id="step-2-heading"
                    className="text-lg font-semibold tracking-tight text-slate-900"
                  >
                    Enter estimated waste quantity
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Give us your best estimate for each selected category. You
                    can add a short description and an optional photo to help
                    the operator.
                  </p>

                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-600/15 bg-amber-50/70 px-4 py-3 text-xs leading-5 text-amber-900">
                    <Info
                      className="mt-0.5 size-4 shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                    <p>
                      <span className="font-semibold">
                        Estimated weight is for initial pricing only.
                      </span>{" "}
                      The actual weight will be recorded by the Operator at
                      collection and used to calculate your final fee.
                    </p>
                  </div>

                  <div className="mt-5 space-y-4">
                    {selectedCategories.map((category) => {
                      const detail = getDetail(category.id);
                      const weightValue = Number(detail.estimatedWeight);
                      const hasWeight =
                        detail.estimatedWeight.trim() !== "" &&
                        Number.isFinite(weightValue) &&
                        weightValue > 0;
                      const lineTotal = hasWeight
                        ? weightValue * category.pricePerKg
                        : 0;
                      const weightError = errors[`weight-${category.id}`];
                      const descriptionError =
                        errors[`description-${category.id}`];
                      const uploadError = errors[`upload-${category.id}`];

                      return (
                        <div
                          key={category.id}
                          className="rounded-2xl border border-slate-900/5 bg-slate-50/50 p-4 sm:p-5"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex min-w-0 items-start gap-3">
                              <CategoryImage
                                src={category.image}
                                alt={`${category.name} waste category`}
                                className="size-14 shrink-0 rounded-xl"
                                iconClassName="size-5"
                              />
                              <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-slate-900">
                                  {category.name}
                                </h3>
                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                  {formatPricePerKg(category.pricePerKg)}
                                  {category.description?.trim()
                                    ? ` · ${category.description.trim()}`
                                    : ""}
                                </p>
                              </div>
                            </div>
                            <span className="inline-flex shrink-0 items-center self-start rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/10">
                              {hasWeight
                                ? formatCurrency(lineTotal)
                                : "Set weight"}
                            </span>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Field
                              label="Estimated weight (kg)"
                              htmlFor={`weight-${category.id}`}
                              required
                            >
                              <Input
                                id={`weight-${category.id}`}
                                type="number"
                                inputMode="decimal"
                                min="0.001"
                                step="0.1"
                                placeholder="e.g. 5"
                                value={detail.estimatedWeight}
                                aria-invalid={Boolean(weightError)}
                                onChange={(event) => {
                                  updateDetail(category.id, {
                                    estimatedWeight: event.target.value,
                                  });
                                  clearError(`weight-${category.id}`);
                                }}
                                className={INPUT_CLASS}
                              />
                              {weightError && (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                  {weightError}
                                </p>
                              )}
                            </Field>

                            <Field
                              label="Estimated line total"
                              hint="Unit price multiplied by your estimated weight."
                            >
                              <div className="flex h-11 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm">
                                <span className="truncate text-xs text-slate-500">
                                  {hasWeight
                                    ? `${formatWeight(weightValue)} × ${formatPricePerKg(category.pricePerKg)}`
                                    : "Enter a weight to preview"}
                                </span>
                                <span className="shrink-0 font-semibold text-slate-900">
                                  {formatCurrency(lineTotal)}
                                </span>
                              </div>
                            </Field>
                          </div>

                          <div className="mt-4">
                            <Field
                              label="Item description (optional)"
                              htmlFor={`description-${category.id}`}
                              hint="Tell the operator what to expect, e.g. flattened cardboard or bagged bottles."
                            >
                              <Input
                                id={`description-${category.id}`}
                                type="text"
                                maxLength={1000}
                                placeholder="Anything the operator should know about this material?"
                                value={detail.description}
                                aria-invalid={Boolean(descriptionError)}
                                onChange={(event) => {
                                  updateDetail(category.id, {
                                    description: event.target.value,
                                  });
                                  clearError(`description-${category.id}`);
                                }}
                                className={INPUT_CLASS}
                              />
                              {descriptionError && (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                  {descriptionError}
                                </p>
                              )}
                            </Field>
                          </div>

                          <div className="mt-4">
                            <p className="text-xs font-semibold text-slate-700">
                              Waste photo (optional)
                            </p>
                            <p className="mt-1 text-[0.7rem] leading-5 text-slate-500">
                              Upload a clear photo (JPEG, PNG, WebP or GIF, max
                              5 MB) so the operator can identify your waste.
                            </p>

                            <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                              {detail.previewUrl ? (
                                <div className="relative w-fit">
                                  <CategoryImage
                                    src={detail.previewUrl}
                                    alt={`${category.name} waste preview`}
                                    className="h-24 w-36 rounded-xl ring-1 ring-slate-900/10"
                                    iconClassName="size-7"
                                  />
                                  {detail.uploading && (
                                    <span className="absolute inset-0 grid place-items-center rounded-xl bg-slate-900/50 text-white">
                                      <Spinner className="size-5" />
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="grid h-24 w-36 shrink-0 place-items-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-400">
                                  <ImageIcon
                                    className="size-6"
                                    aria-hidden="true"
                                  />
                                </div>
                              )}

                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  ref={(element) => {
                                    fileInputRefs.current[category.id] = element;
                                  }}
                                  type="file"
                                  accept={IMAGE_ACCEPT_ATTRIBUTE}
                                  className="hidden"
                                  onChange={(event) => {
                                    const input = event.currentTarget;
                                    const file = input.files?.[0];
                                    input.value = "";
                                    void handleImageSelect(category.id, file);
                                  }}
                                />
                                <Button
                                  type="button"
                                  variant="outline"
                                  disabled={detail.uploading}
                                  onClick={() =>
                                    fileInputRefs.current[category.id]?.click()
                                  }
                                  className={cn(OUTLINE_BUTTON_CLASS, "h-10")}
                                >
                                  {detail.uploading ? (
                                    <>
                                      <Spinner />
                                      Uploading…
                                    </>
                                  ) : (
                                    <>
                                      <Upload
                                        className="size-4"
                                        aria-hidden="true"
                                      />
                                      {detail.wasteImage
                                        ? "Replace photo"
                                        : "Upload photo"}
                                    </>
                                  )}
                                </Button>
                                {(detail.previewUrl || detail.wasteImage) &&
                                  !detail.uploading && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      onClick={() => removeImage(category.id)}
                                      className="h-10 rounded-xl px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                    >
                                      <Trash2
                                        className="size-3.5"
                                        aria-hidden="true"
                                      />
                                      Remove
                                    </Button>
                                  )}
                              </div>
                            </div>

                            {detail.wasteImage && !detail.uploading && (
                              <p className="mt-2 text-[0.7rem] font-medium text-emerald-700">
                                Photo uploaded and attached to this item.
                              </p>
                            )}
                            {detail.uploadError && (
                              <p
                                role="alert"
                                className="mt-2 text-xs font-medium text-rose-600"
                              >
                                {detail.uploadError}
                              </p>
                            )}
                            {uploadError && (
                              <p className="mt-2 text-xs font-medium text-rose-600">
                                {uploadError}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Step 3: Pickup information */}
              {step === 3 && (
                <section aria-labelledby="step-3-heading">
                  <h2
                    id="step-3-heading"
                    className="text-lg font-semibold tracking-tight text-slate-900"
                  >
                    Pickup information
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Where and when should our operator collect your materials?
                    Our team confirms the final schedule with you before pickup.
                  </p>

                  <div className="mt-5 space-y-4">
                    <Field
                      label="Pickup address"
                      htmlFor="pickup-address"
                      required
                      hint="Include house or unit number, street, and any landmark that helps the operator find you."
                    >
                      <Textarea
                        id="pickup-address"
                        value={pickupAddress}
                        onChange={(event) => {
                          setPickupAddress(event.target.value);
                          clearError("address");
                        }}
                        rows={3}
                        maxLength={500}
                        placeholder="e.g. 24 Greenway Avenue, Apt 3B, Springfield"
                        aria-invalid={Boolean(errors.address)}
                        className={TEXTAREA_CLASS}
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {errors.address}
                        </p>
                      )}
                    </Field>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        label="Service area"
                        htmlFor="pickup-area"
                        required
                      >
                        <Select
                          value={areaId}
                          onValueChange={(value) => {
                            setAreaId(value);
                            clearError("areaId");
                          }}
                        >
                          <SelectTrigger
                            id="pickup-area"
                            aria-invalid={Boolean(errors.areaId)}
                            className={cn(
                              "h-11! w-full rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-sm data-[placeholder]:text-slate-400",
                              errors.areaId && "border-rose-400",
                            )}
                          >
                            <SelectValue placeholder="Select your area" />
                          </SelectTrigger>
                          <SelectContent className="max-h-72 rounded-xl">
                            {areas.map((area) => (
                              <SelectItem
                                key={area.id}
                                value={area.id}
                                className="rounded-lg py-2 text-sm"
                              >
                                {area.name} — {area.city}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.areaId && (
                          <p className="mt-1 text-xs font-medium text-rose-600">
                            {errors.areaId}
                          </p>
                        )}
                      </Field>

                      <Field
                        label="Preferred date"
                        htmlFor="pickup-date"
                        required
                        hint="Pick a future date that works for you."
                      >
                        <Input
                          id="pickup-date"
                          type="date"
                          min={tomorrow}
                          value={preferredDate}
                          onChange={(event) => {
                            setPreferredDate(event.target.value);
                            clearError("preferredDate");
                          }}
                          aria-invalid={Boolean(errors.preferredDate)}
                          className={INPUT_CLASS}
                        />
                        {errors.preferredDate && (
                          <p className="mt-1 text-xs font-medium text-rose-600">
                            {errors.preferredDate}
                          </p>
                        )}
                      </Field>
                    </div>

                    <Field
                      label="Preferred time window"
                      htmlFor="pickup-time"
                      required
                    >
                      <div
                        id="pickup-time"
                        role="radiogroup"
                        aria-label="Preferred time window"
                        className="grid gap-2.5 sm:grid-cols-3"
                      >
                        {TIME_SLOTS.map((slot) => {
                          const active = preferredTimeSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => {
                                setPreferredTimeSlot(slot);
                                clearError("preferredTimeSlot");
                              }}
                              className={cn(
                                "flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40",
                                active
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/40",
                              )}
                            >
                              <Clock
                                className={cn(
                                  "size-4 shrink-0",
                                  active ? "text-emerald-600" : "text-slate-400",
                                )}
                                aria-hidden="true"
                              />
                              <span>{slot}</span>
                            </button>
                          );
                        })}
                      </div>
                      {errors.preferredTimeSlot && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {errors.preferredTimeSlot}
                        </p>
                      )}
                    </Field>

                    <Field
                      label="Special instructions (optional)"
                      htmlFor="pickup-instructions"
                      hint="Access codes, parking notes, gate details or anything else the operator should know."
                    >
                      <Textarea
                        id="pickup-instructions"
                        value={instructions}
                        onChange={(event) => {
                          setInstructions(event.target.value);
                          clearError("instructions");
                        }}
                        rows={3}
                        maxLength={1000}
                        placeholder="e.g. Ring the bell at the side gate; bags are near the garage."
                        aria-invalid={Boolean(errors.instructions)}
                        className={TEXTAREA_CLASS}
                      />
                      {errors.instructions && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {errors.instructions}
                        </p>
                      )}
                    </Field>
                  </div>
                </section>
              )}

              {/* Step 4: Review request */}
              {step === 4 && (
                <section aria-labelledby="step-4-heading" className="space-y-5">
                  <div>
                    <h2
                      id="step-4-heading"
                      className="text-lg font-semibold tracking-tight text-slate-900"
                    >
                      Review your request
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Check everything below before submitting. You can jump
                      back to any step to make changes.
                    </p>
                  </div>

                  {/* Materials */}
                  <div className="rounded-2xl border border-slate-900/5 bg-slate-50/50 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Materials ({selectedCategories.length})
                      </h3>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => goToStep(1)}
                        className="h-8 rounded-lg border-emerald-200 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                      >
                        Edit categories
                      </Button>
                    </div>

                    <ul className="mt-3.5 space-y-2.5">
                      {selectedCategories.map((category) => {
                        const detail = getDetail(category.id);
                        const weight = Number(detail.estimatedWeight);
                        const validWeight =
                          Number.isFinite(weight) && weight > 0 ? weight : 0;
                        const lineTotal = validWeight * category.pricePerKg;
                        return (
                          <li
                            key={category.id}
                            className="flex flex-col gap-3 rounded-xl border border-slate-900/5 bg-white p-3.5 sm:flex-row sm:items-start sm:justify-between"
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <CategoryImage
                                src={detail.previewUrl || category.image}
                                alt={
                                  detail.previewUrl
                                    ? `${category.name} waste photo`
                                    : `${category.name} waste category`
                                }
                                className="size-14 shrink-0 rounded-xl"
                                iconClassName="size-5"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900">
                                  {category.name}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  {formatWeight(validWeight)} estimated ·{" "}
                                  {formatPricePerKg(category.pricePerKg)}
                                </p>
                                {detail.description.trim() && (
                                  <p className="mt-1 text-xs leading-5 text-slate-600">
                                    {detail.description.trim()}
                                  </p>
                                )}
                                {detail.wasteImage && (
                                  <p className="mt-1 text-[0.68rem] font-medium text-emerald-700">
                                    Waste photo attached
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1.5">
                              <span className="text-sm font-bold text-slate-900">
                                {formatCurrency(lineTotal)}
                              </span>
                              <button
                                type="button"
                                onClick={() => goToStep(2)}
                                className="text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
                              >
                                Edit quantity
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Pickup information */}
                  <div className="rounded-2xl border border-slate-900/5 bg-slate-50/50 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Pickup information
                      </h3>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => goToStep(3)}
                        className="h-8 rounded-lg border-emerald-200 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                      >
                        Edit pickup info
                      </Button>
                    </div>

                    <dl className="mt-3.5 grid gap-3 sm:grid-cols-2">
                      <ReviewTile
                        icon={<MapPin className="size-3.5" />}
                        label="Pickup address"
                        className="sm:col-span-2"
                      >
                        <span className="whitespace-pre-wrap">
                          {pickupAddress.trim()}
                        </span>
                      </ReviewTile>
                      <ReviewTile
                        icon={<MapPin className="size-3.5" />}
                        label="Service area"
                      >
                        {selectedArea
                          ? `${selectedArea.name} — ${selectedArea.city}`
                          : "—"}
                      </ReviewTile>
                      <ReviewTile
                        icon={<CalendarDays className="size-3.5" />}
                        label="Preferred date"
                      >
                        {formatDate(preferredDate)}
                      </ReviewTile>
                      <ReviewTile
                        icon={<Clock className="size-3.5" />}
                        label="Preferred time window"
                      >
                        {preferredTimeSlot || "—"}
                      </ReviewTile>
                      <ReviewTile
                        icon={<Info className="size-3.5" />}
                        label="Special instructions"
                      >
                        {instructions.trim() ? (
                          <span className="whitespace-pre-wrap">
                            {instructions.trim()}
                          </span>
                        ) : (
                          <span className="text-slate-500">None</span>
                        )}
                      </ReviewTile>
                    </dl>
                  </div>

                  {/* Fee summary */}
                  <div className="rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-emerald-600/10 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-emerald-700">
                          Estimated collection fee
                        </p>
                        <p className="mt-1.5 text-3xl font-bold tracking-tight text-emerald-900">
                          {formatCurrency(estimatedTotal)}
                        </p>
                        <p className="mt-1.5 max-w-lg text-xs leading-5 text-slate-600">
                          Based on {formatWeight(totalEstimatedWeight)} across{" "}
                          {selectedCategories.length}{" "}
                          {selectedCategories.length === 1
                            ? "category"
                            : "categories"}
                          . The final fee is calculated from the actual weight
                          recorded by the Operator at collection.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs text-slate-600 ring-1 ring-emerald-600/10">
                        <ShieldCheck
                          className="size-4 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        No payment is due until after collection.
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Step 5: Submit */}
              {step === 5 && (
                <section aria-labelledby="step-5-heading">
                  <div className="rounded-2xl border border-emerald-600/15 bg-emerald-50/50 p-5 sm:p-6">
                    <div className="flex items-start gap-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
                        <CheckCircle2
                          className="size-5"
                          aria-hidden="true"
                        />
                      </span>
                      <div className="min-w-0">
                        <h2
                          id="step-5-heading"
                          className="text-lg font-semibold tracking-tight text-slate-900"
                        >
                          Ready to submit your request?
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          Your request will be sent to our admin team for
                          review. Once approved, an operator is assigned and
                          will confirm the pickup date and time window with you.
                        </p>
                      </div>
                    </div>

                    <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                      <ReviewTile
                        icon={<ShieldCheck className="size-3.5" />}
                        label="Estimated fee"
                      >
                        <span className="text-lg font-bold tracking-tight text-emerald-800">
                          {formatCurrency(estimatedTotal)}
                        </span>
                        <span className="block text-xs text-slate-500">
                          Final fee confirmed after collection
                        </span>
                      </ReviewTile>
                      <ReviewTile
                        icon={<Scale className="size-3.5" />}
                        label="Materials"
                      >
                        {selectedCategories.length}{" "}
                        {selectedCategories.length === 1
                          ? "category"
                          : "categories"}{" "}
                        · {formatWeight(totalEstimatedWeight)} estimated
                      </ReviewTile>
                      <ReviewTile
                        icon={<CalendarDays className="size-3.5" />}
                        label="Preferred pickup"
                      >
                        {formatDate(preferredDate)}
                        <span className="block text-xs text-slate-500">
                          {preferredTimeSlot}
                        </span>
                      </ReviewTile>
                      <ReviewTile
                        icon={<MapPin className="size-3.5" />}
                        label="Service area"
                      >
                        {selectedArea
                          ? `${selectedArea.name} — ${selectedArea.city}`
                          : "—"}
                      </ReviewTile>
                      <ReviewTile
                        icon={<MapPin className="size-3.5" />}
                        label="Pickup address"
                        className="sm:col-span-2"
                      >
                        <span className="whitespace-pre-wrap">
                          {pickupAddress.trim()}
                        </span>
                      </ReviewTile>
                    </dl>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                    >
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0 text-rose-500"
                        aria-hidden="true"
                      />
                      <p className="leading-6">{submitError}</p>
                    </div>
                  )}
                </section>
              )}

              {/* Wizard navigation */}
              <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                {step === 1 ? (
                  <Button
                    asChild
                    variant="outline"
                    className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-5")}
                  >
                    <Link href="/dashboard/requests">Cancel</Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => goToStep(step - 1)}
                    disabled={submitting}
                    className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-5")}
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    Back
                  </Button>
                )}

                {step < STEPS.length ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className={cn(PRIMARY_BUTTON_CLASS, "h-11 px-5")}
                  >
                    {step === 4 ? "Continue to submit" : "Continue"}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={submitting}
                    className={cn(PRIMARY_BUTTON_CLASS, "h-11 px-5")}
                  >
                    {submitting ? (
                      <>
                        <Spinner />
                        Submitting request…
                      </>
                    ) : (
                      <>
                        Submit Request
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
