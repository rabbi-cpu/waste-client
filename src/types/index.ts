import type { UserRole } from "@/lib/roles";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string | null;
  image?: string | null;
  emailVerified?: boolean;
  isActive?: boolean;
}

/** Shape returned by `GET /api/auth/me` on the Express backend. */
export interface MeResponse {
  success: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
}

export interface ProfileResponse {
  success: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    emailVerified?: boolean;
    image?: string | null;
    phone?: string | null;
    role: UserRole;
    isActive?: boolean;
    createdAt?: string;
    updatedAt?: string;
  };
}

export interface ApiErrorPayload {
  success?: boolean;
  message?: string;
  errors?: unknown;
}

/** Response from `POST /api/uploads/image` (multipart field name: `image`). */
export interface UploadImageResponse {
  success: boolean;
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

/* -------------------------------------------------------------------------- */
/*  Public catalog                                                            */
/* -------------------------------------------------------------------------- */

export interface WasteCategory {
  id: string;
  _id?: string;
  name: string;
  description?: string;
  image: string;
  examples: string[];
  pricePerKg: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoriesResponse {
  success: boolean;
  categories: WasteCategory[];
}

export interface ServiceArea {
  id: string;
  _id?: string;
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AreasResponse {
  success: boolean;
  areas: ServiceArea[];
}

/* -------------------------------------------------------------------------- */
/*  Notifications                                                             */
/* -------------------------------------------------------------------------- */

export interface NotificationItem {
  id: string;
  _id?: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  relatedRequestId?: string | null;
  isRead: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationsResponse {
  success: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
}

export interface MarkNotificationReadResponse {
  success: boolean;
  notification: NotificationItem;
  unreadCount: number;
}

export interface MarkAllNotificationsReadResponse {
  success: boolean;
  message?: string;
  modifiedCount?: number;
  unreadCount: number;
}

/* -------------------------------------------------------------------------- */
/*  AI assistant                                                              */
/* -------------------------------------------------------------------------- */

export interface AiChatHistoryEntry {
  role: "user" | "model";
  text: string;
}

export interface AiChatResponse {
  success: boolean;
  reply: string;
  model?: string;
}

/* -------------------------------------------------------------------------- */
/*  Collection requests                                                       */
/* -------------------------------------------------------------------------- */

export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type RequestPaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

export type ProcessingStatus = "PENDING" | "PROCESSED";

export interface RequestItem {
  id?: string;
  categoryId: string;
  categoryName: string;
  unitPrice: number;
  estimatedWeight: number;
  actualWeight?: number | null;
  description?: string | null;
  wasteImage?: string | null;
  recyclableWeight?: number | null;
  nonRecyclableWeight?: number | null;
  recyclingCenter?: string | null;
  processingNotes?: string | null;
  processingStatus: ProcessingStatus;
}

export interface PopulatedUser {
  id: string;
  name: string;
  email?: string;
  phone?: string | null;
  image?: string | null;
  role?: UserRole;
  isActive?: boolean;
}

export interface PopulatedArea {
  id: string;
  name: string;
  city?: string;
  description?: string;
  isActive?: boolean;
}

export interface CollectionRequest {
  id: string;
  _id?: string;
  requestNumber: string;
  customerId?: string | PopulatedUser;
  operatorId?: string | PopulatedUser | null;
  items: RequestItem[];
  pickupAddress: string;
  areaId?: string | PopulatedArea | null;
  preferredDate: string;
  preferredTimeSlot: string;
  confirmedDate?: string | null;
  confirmedTimeSlot?: string | null;
  instructions?: string | null;
  collectionProofImage?: string | null;
  collectionNotes?: string | null;
  collectedAt?: string | null;
  estimatedFee: number;
  finalFee?: number | null;
  requestStatus: RequestStatus;
  paymentStatus: RequestPaymentStatus;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface RequestListResponse {
  success: boolean;
  requests: CollectionRequest[];
  pagination: PaginationMeta;
}

export interface RequestResponse {
  success: boolean;
  message?: string;
  request: CollectionRequest;
}

/* -------------------------------------------------------------------------- */
/*  Payments                                                                  */
/* -------------------------------------------------------------------------- */

export type PaymentRecordStatus = "PENDING" | "PAID" | "FAILED";

export interface PaymentRequestSummary {
  id: string;
  requestNumber: string;
  requestStatus: RequestStatus;
  paymentStatus: RequestPaymentStatus;
  estimatedFee: number;
  finalFee?: number | null;
  preferredDate?: string;
  pickupAddress?: string;
}

export interface PaymentRecord {
  id: string;
  requestId?: string | PaymentRequestSummary | null;
  requestNumber?: string;
  customerId?: string;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentRecordStatus;
  gatewayResponse?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt?: string;
}

export interface PaymentListResponse {
  success: boolean;
  payments: PaymentRecord[];
  pagination: PaginationMeta;
}

export interface PaymentResponse {
  success: boolean;
  message?: string;
  payment: PaymentRecord;
}

export interface CheckoutSessionResponse {
  success: boolean;
  message?: string;
  sessionId: string;
  url: string;
}

export interface VerifySessionResponse {
  success: boolean;
  message?: string;
  payment: PaymentRecord;
  request: CollectionRequest;
}

/* -------------------------------------------------------------------------- */
/*  Admin / operator management                                               */
/* -------------------------------------------------------------------------- */

export interface OperatorRecord {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  image?: string | null;
  role: "OPERATOR";
  isActive: boolean;
  assignedRequestsCount?: number;
  activeRequestsCount?: number;
  completedRequestsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface OperatorListResponse {
  success: boolean;
  operators: OperatorRecord[];
  pagination: PaginationMeta;
}

export interface OperatorResponse {
  success: boolean;
  operator: OperatorRecord;
}

export interface AdminCategoriesResponse {
  success: boolean;
  categories: WasteCategory[];
  pagination: PaginationMeta;
}

export interface AdminCategoryResponse {
  success: boolean;
  category: WasteCategory;
  message?: string;
  deactivated?: boolean;
}

export interface AdminAreasResponse {
  success: boolean;
  areas: ServiceArea[];
  pagination: PaginationMeta;
}

export interface AdminAreaResponse {
  success: boolean;
  area: ServiceArea;
  message?: string;
  deactivated?: boolean;
}

export interface AdminDeleteResponse {
  success: boolean;
  message?: string;
  deactivated?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Analytics                                                                 */
/* -------------------------------------------------------------------------- */

export interface CustomerAnalyticsResponse {
  success: boolean;
  summary: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollected: number;
    totalAmountPaid: number;
  };
  statusOverview: { status: RequestStatus; count: number }[];
  recentRequests: CollectionRequest[];
}

export interface OperatorAnalyticsResponse {
  success: boolean;
  summary: {
    totalAssigned: number;
    newAssigned: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWeight: number;
  };
  charts: {
    monthlyCollections: { year: number; month: number; label: string; count: number }[];
    wasteByCategory: { categoryId: string; categoryName: string; totalWeight: number }[];
  };
}

export interface AdminAnalyticsResponse {
  success: boolean;
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycledWaste: number;
    totalRevenue: number;
  };
  charts: {
    monthlyRequests: { year: number; month: number; label: string; count: number }[];
    monthlyRevenue: { year: number; month: number; label: string; revenue: number }[];
    wasteByCategory: { categoryId: string; categoryName: string; totalWeight: number }[];
    recycledVsNonRecycled: {
      recyclableWeight: number;
      nonRecyclableWeight: number;
    };
    areaStats: {
      areaId: string;
      areaName: string;
      city: string | null;
      collectionCount: number;
      totalWeight: number;
    }[];
    recyclingCenterStats: {
      recyclingCenter: string;
      totalWeight: number;
      recyclableWeight: number;
      nonRecyclableWeight: number;
      processedItems: number;
    }[];
    statusDistribution: { status: RequestStatus; count: number }[];
  };
}
