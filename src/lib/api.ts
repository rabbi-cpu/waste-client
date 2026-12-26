import { authClient, API_URL } from "@/lib/auth-client";

export const API_BASE_URL = API_URL;

type QueryValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions
  extends Omit<RequestInit, "body" | "headers"> {
  /** Plain objects/arrays are sent as JSON; FormData, Blob, URLSearchParams and strings pass through. */
  body?: unknown;
  headers?: HeadersInit;
  /** Query-string parameters appended to the URL. Nullish values are skipped. */
  query?: Record<string, QueryValue>;
  /** Attach the Better Auth JWT. Defaults to `true`. Set `false` for public endpoints. */
  auth?: boolean;
  /** Explicit token override (skips the JWT cache when provided). */
  token?: string | null;
}

interface CachedToken {
  value: string;
  /** Epoch ms at which the JWT expires. */
  expiresAt: number;
}

const TOKEN_REFRESH_BUFFER_MS = 30_000;
const FALLBACK_TOKEN_TTL_MS = 13 * 60 * 1000;
const DEFAULT_NETWORK_ERROR =
  "Unable to reach the EcoCollect server. Please check your connection and try again.";

let cachedToken: CachedToken | null = null;
let tokenInFlight: Promise<string | null> | null = null;
/** Bumped whenever the cache is cleared so stale in-flight responses are ignored. */
let tokenVersion = 0;

/**
 * Clean, typed error thrown for every failed API call (HTTP errors and
 * network failures).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;
  readonly isNetworkError: boolean;

  constructor(
    message: string,
    options: { status?: number; data?: unknown; isNetworkError?: boolean } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.data = options.data;
    this.isNetworkError = options.isNetworkError ?? false;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }
}

/** Reads the `exp` claim (ms) from a JWT without verifying it. */
function decodeJwtExpiry(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const decoded = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof decoded.exp === "number" ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

async function requestToken(): Promise<string | null> {
  const version = tokenVersion;
  try {
    const result = await authClient.token();
    const token = result.data?.token;
    if (result.error || !token) return null;
    const expiresAt = decodeJwtExpiry(token) ?? Date.now() + FALLBACK_TOKEN_TTL_MS;
    if (version === tokenVersion) {
      cachedToken = { value: token, expiresAt };
    }
    return token;
  } catch {
    return null;
  }
}

/**
 * Returns a valid Better Auth JWT, fetching and caching one from
 * `GET /api/auth/token` when needed. Pass `{ forceRefresh: true }` after
 * signing in/out or when the backend rejects a token with 401.
 */
export async function getAuthToken(
  options: { forceRefresh?: boolean } = {},
): Promise<string | null> {
  const { forceRefresh = false } = options;

  if (forceRefresh) {
    cachedToken = null;
    tokenInFlight = null;
  }

  if (
    !forceRefresh &&
    cachedToken &&
    cachedToken.expiresAt - TOKEN_REFRESH_BUFFER_MS > Date.now()
  ) {
    return cachedToken.value;
  }

  if (!tokenInFlight) {
    const pending = requestToken();
    tokenInFlight = pending;
    void pending.finally(() => {
      if (tokenInFlight === pending) tokenInFlight = null;
    });
    return pending;
  }

  return tokenInFlight;
}

/** Drops the cached JWT. Call on sign-in, sign-out and after a 401. */
export function clearTokenCache(): void {
  tokenVersion += 1;
  cachedToken = null;
  tokenInFlight = null;
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const isAbsolute = /^https?:\/\//i.test(path);
  const rawUrl = isAbsolute ? path : `${API_BASE_URL}${normalizedPath}`;
  const isRelative = !/^[a-z][a-z\d+\-.]*:\/\//i.test(rawUrl);

  let url: URL;
  try {
    // Relative URLs (the default same-origin proxy mode) must be parsed
    // against the current origin.
    const base =
      isRelative && typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost";
    url = new URL(rawUrl, base);
  } catch {
    throw new ApiError(`Invalid API URL: ${path}`, { status: 0 });
  }
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return isRelative ? `${url.pathname}${url.search}` : url.toString();
}

function isBodyInit(body: unknown): body is BodyInit {
  return (
    typeof body === "string" ||
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof Blob ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body) ||
    (typeof ReadableStream !== "undefined" && body instanceof ReadableStream)
  );
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "string") {
    const trimmed = payload.trim();
    if (trimmed && !trimmed.startsWith("<") && trimmed.length <= 300) {
      return trimmed;
    }
    return fallback;
  }
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["message", "error", "detail"]) {
      const value = record[key];
      if (typeof value === "string" && value.trim()) return value.trim();
    }
  }
  return fallback;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("json") || /^[[{]/.test(text.trim())) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }
  return text;
}

/**
 * Centralized fetch wrapper for the Express API.
 *
 * - Automatically attaches `Authorization: Bearer <Better Auth JWT>`.
 * - Caches the JWT until shortly before expiry and retries once with a fresh
 *   token if the backend answers 401 (e.g. role/session changed).
 * - Handles JSON request/response bodies and `FormData` uploads.
 * - Throws `ApiError` with the backend's message and HTTP status.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    auth = true,
    token: explicitToken,
    query,
    body,
    headers: providedHeaders,
    credentials,
    ...init
  } = options;

  const url = buildUrl(path, query);
  const headers = new Headers(providedHeaders);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  let requestBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (isBodyInit(body)) {
      requestBody = body;
      // Never set Content-Type for FormData/Blob — the browser adds the boundary.
      if (body instanceof FormData || body instanceof Blob) {
        headers.delete("Content-Type");
      }
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      requestBody = JSON.stringify(body);
    }
  }

  const send = async (token: string | null): Promise<Response> => {
    const requestHeaders = new Headers(headers);
    if (auth && token) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }
    try {
      return await fetch(url, {
        ...init,
        method: init.method ?? (requestBody !== undefined ? "POST" : "GET"),
        headers: requestHeaders,
        body: requestBody,
        credentials: credentials ?? "include",
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }
      throw new ApiError(DEFAULT_NETWORK_ERROR, { isNetworkError: true });
    }
  };

  let token: string | null = null;
  if (auth) {
    token = explicitToken !== undefined ? explicitToken : await getAuthToken();
    if (!token && explicitToken === undefined) {
      throw new ApiError(
        "You are not signed in. Please sign in to continue.",
        { status: 401 },
      );
    }
  }

  let response = await send(token);

  // A cached token can go stale (expired or session revoked). Retry once with
  // a freshly minted JWT before surfacing a 401 to the caller.
  if (response.status === 401 && auth && explicitToken === undefined) {
    const freshToken = await getAuthToken({ forceRefresh: true });
    if (freshToken) {
      response = await send(freshToken);
    }
    if (response.status === 401) {
      clearTokenCache();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth:unauthorized"));
      }
    }
  }

  const payload = await parseResponseBody(response);

  if (!response.ok) {
    const fallback = response.statusText
      ? `Request failed with status ${response.status} (${response.statusText}).`
      : `Request failed with status ${response.status}.`;
    throw new ApiError(extractErrorMessage(payload, fallback), {
      status: response.status,
      data: payload,
    });
  }

  return payload as T;
}

type MethodOptions = Omit<ApiRequestOptions, "body" | "method">;

/** Convenience helpers around `apiFetch`. */
export const api = {
  get: <T>(path: string, options?: MethodOptions) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: MethodOptions) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: MethodOptions) =>
    apiFetch<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: MethodOptions) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: MethodOptions) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
};
