import type {
  CollectionRequest,
  PaymentRecord,
  PaymentRequestSummary,
  PopulatedArea,
  PopulatedUser,
} from "@/types";

/** Reads a populated customer object, or null when the API returned an id. */
export function requestCustomer(request: CollectionRequest): PopulatedUser | null {
  return request.customerId && typeof request.customerId === "object"
    ? request.customerId
    : null;
}

/** Reads a populated operator object, or null when the API returned an id. */
export function requestOperator(request: CollectionRequest): PopulatedUser | null {
  return request.operatorId && typeof request.operatorId === "object"
    ? request.operatorId
    : null;
}

/** Reads a populated service area object, or null when it is missing. */
export function requestArea(request: CollectionRequest): PopulatedArea | null {
  return request.areaId && typeof request.areaId === "object"
    ? request.areaId
    : null;
}

export function requestAreaLabel(request: CollectionRequest): string {
  const area = requestArea(request);
  if (!area) return "Service area pending";
  return area.city ? `${area.name}, ${area.city}` : area.name;
}

export function requestCustomerName(request: CollectionRequest, fallback = "Customer"): string {
  return requestCustomer(request)?.name ?? fallback;
}

export function requestOperatorName(request: CollectionRequest, fallback = "Unassigned"): string {
  return requestOperator(request)?.name ?? fallback;
}

/** Total weight across items using recorded actual weights when present. */
export function requestWeight(
  request: CollectionRequest,
  mode: "actual" | "estimated" = "estimated",
): number {
  return (request.items ?? []).reduce((sum, item) => {
    const value =
      mode === "actual" && typeof item.actualWeight === "number"
        ? item.actualWeight
        : item.estimatedWeight;
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);
}

/** True once at least one item has a recorded actual weight. */
export function hasActualWeights(request: CollectionRequest): boolean {
  return (request.items ?? []).some(
    (item) => typeof item.actualWeight === "number" && item.actualWeight > 0,
  );
}

/** Amount the customer pays: final fee once collected, otherwise estimate. */
export function requestPayableAmount(request: CollectionRequest): number {
  return request.finalFee ?? request.estimatedFee ?? 0;
}

/** True while the request is awaiting online payment. */
export function isAwaitingPayment(request: CollectionRequest): boolean {
  return request.requestStatus === "AWAITING_PAYMENT";
}

/** All items processed for recycling. */
export function allItemsProcessed(request: CollectionRequest): boolean {
  const items = request.items ?? [];
  return items.length > 0 && items.every((item) => item.processingStatus === "PROCESSED");
}

/** Serializes a payment's populated request summary. */
export function paymentRequest(payment: PaymentRecord): PaymentRequestSummary | null {
  return payment.requestId && typeof payment.requestId === "object"
    ? payment.requestId
    : null;
}
