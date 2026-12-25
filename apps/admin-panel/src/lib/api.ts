import { authStore } from "./auth-store";

// `||`, not `??`: the Docker build sets NEXT_PUBLIC_API_URL to the empty string
// when its build ARG is unset, and `??` would happily keep that empty value.
const BASE_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/v1`;

/**
 * "/panel" when the panel is served under a path of the shop's domain, else "".
 * next/link and the router add it by themselves; a plain window.location does not.
 */
const RAW_BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").trim().replace(/\/+$/, "");
export const BASE_PATH = /^\/[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(RAW_BASE_PATH) ? RAW_BASE_PATH : "";

/** Non-upload requests give up after this; nginx caps the API at 60 s anyway. */
const REQUEST_TIMEOUT_MS = 30_000;

export interface ListMeta {
  page?: number;
  perPage?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiErrorDetail {
  field?: string;
  issue?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
    public readonly details?: ApiErrorDetail[],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface Envelope {
  success?: boolean;
  data?: unknown;
  meta?: ListMeta;
  error?: { code?: string; message?: string; details?: ApiErrorDetail[] };
}

export type QueryValue = string | number | boolean | null | undefined;

function buildQuery(query?: Record<string, QueryValue>): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** Single-flight refresh: concurrent 401s share one refresh request. */
let refreshInFlight: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(`${BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
          headers: { Accept: "application/json" },
          // Single-flight: every concurrent 401 awaits THIS promise, so a
          // refresh that never settles hangs the whole panel, not one request.
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!res.ok) return false;
        const json = (await res.json().catch(() => null)) as Envelope | null;
        const data = (json?.data ?? {}) as { accessToken?: unknown };
        if (typeof data.accessToken === "string" && data.accessToken.length > 0) {
          authStore.setToken(data.accessToken);
          return true;
        }
        return false;
      } catch {
        return false;
      }
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
}

export interface ApiResult<T> {
  data: T;
  meta?: ListMeta;
}

/**
 * Fetch wrapper for the Get It Sasta API.
 * - unwraps the `{ success, data, meta }` envelope (throws ApiError otherwise)
 * - attaches the Bearer token from the in-memory auth store
 * - on 401: single-flight refresh, retry once, then redirect to /login
 */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<ApiResult<T>> {
  const { method = "GET", body, query } = options;
  const url = `${BASE_URL}${path}${buildQuery(query)}`;

  const doFetch = async (): Promise<Response> => {
    const headers: Record<string, string> = { Accept: "application/json" };
    const token = authStore.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    try {
      return await fetch(url, {
        method,
        credentials: "include",
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        // Without this a stalled request never settles: the mutation stays
        // pending, its button stays disabled and the admin has no way forward
        // but a page reload. Uploads are deliberately left uncapped — a large
        // file on a slow line legitimately takes longer than this.
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (e) {
      // A timeout surfaces as a TimeoutError DOMException whose message
      // ("signal timed out") means nothing to an admin; the toast shows it
      // verbatim. Give both failure shapes a sentence someone can act on.
      if (e instanceof DOMException && e.name === "TimeoutError") {
        throw new ApiError("The server took too long to respond. Please try again.", "TIMEOUT", 0);
      }
      throw new ApiError("Could not reach the server. Check your connection.", "NETWORK_ERROR", 0);
    }
  };

  let res = await doFetch();

  if (res.status === 401 && !path.startsWith("/auth/")) {
    const refreshed = await refreshSession();
    if (refreshed) res = await doFetch();
    if (!refreshed || res.status === 401) {
      authStore.setToken(null);
      if (typeof window !== "undefined" && !window.location.pathname.startsWith(`${BASE_PATH}/login`)) {
        window.location.assign(`${BASE_PATH}/login`);
      }
      throw new ApiError("Your session has expired. Please sign in again.", "UNAUTHENTICATED", 401);
    }
  }

  const json = (await res.json().catch(() => null)) as Envelope | null;

  if (!res.ok || !json || json.success === false) {
    const err = json?.error;
    throw new ApiError(
      err?.message ?? `Request failed with status ${res.status}`,
      err?.code ?? "UNKNOWN_ERROR",
      res.status,
      err?.details,
    );
  }

  return { data: json.data as T, meta: json.meta };
}

/** Convenience helper when the caller only needs the data payload. */
export async function apiData<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const result = await api<T>(path, options);
  return result.data;
}


/** Authenticated file download (e.g. the full backup): saves what the API returns. */
export async function downloadFile(path: string, fallbackName: string): Promise<void> {
  const url = `${BASE_URL}${path}`;
  const doFetch = (): Promise<Response> => {
    const headers: Record<string, string> = {};
    const token = authStore.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(url, { credentials: "include", headers, signal: AbortSignal.timeout(180_000) });
  };
  let res = await doFetch();
  if (res.status === 401) {
    const refreshed = await refreshSession();
    if (refreshed) res = await doFetch();
  }
  if (!res.ok) {
    const json = (await res.json().catch(() => null)) as Envelope | null;
    throw new ApiError(json?.error?.message ?? `Download failed (${res.status})`, json?.error?.code ?? "DOWNLOAD_ERROR", res.status);
  }
  const name = /filename="?([^";]+)"?/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? fallbackName;
  const blob = await res.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

/** Multipart upload helper (the JSON `api` wrapper can't send FormData). */
export async function uploadFile<T>(path: string, file: File): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const form = new FormData();
  form.append("file", file);
  const doFetch = (): Promise<Response> => {
    const headers: Record<string, string> = { Accept: "application/json" };
    const token = authStore.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(url, { method: "POST", credentials: "include", headers, body: form });
  };
  let res = await doFetch();
  if (res.status === 401) {
    const refreshed = await refreshSession();
    if (refreshed) res = await doFetch();
  }
  const json = (await res.json().catch(() => null)) as Envelope | null;
  if (!res.ok || !json || json.success === false) {
    const err = json?.error;
    throw new ApiError(err?.message ?? `Upload failed (${res.status})`, err?.code ?? "UPLOAD_ERROR", res.status, err?.details);
  }
  return json.data as T;
}
