import { authClient } from "./auth-client";
import type { ApiSuccess, PublicUser } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: unknown;

  constructor(status: number, message: string, errors?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

let tokenCache: { token: string; refreshAt: number } | null = null;

export function clearTokenCache() {
  tokenCache = null;
}

function readTokenExpiry(token: string): number | null {
  try {
    const segment = token.split(".")[1];
    if (!segment) return null;
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

/** Fetch the short-lived Better Auth JWT (used as Bearer token for Express APIs). */
export async function getAuthToken(force = false): Promise<string> {
  if (!force && tokenCache && Date.now() < tokenCache.refreshAt) {
    return tokenCache.token;
  }

  const result = await authClient.token();
  const token = result.data?.token;

  if (result.error || !token) {
    throw new ApiError(
      result.error?.status ?? 401,
      result.error?.message ?? "Please sign in to continue.",
    );
  }

  const expiry = readTokenExpiry(token);
  tokenCache = {
    token,
    // Renew 30 seconds before expiry by refetching from Better Auth.
    refreshAt: expiry ? expiry - 30_000 : Date.now() + 30_000,
  };
  return token;
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Send Authorization: Bearer <JWT>. Defaults to true. */
  auth?: boolean;
};

async function request<T>(
  path: string,
  options: ApiFetchOptions,
  isRetry: boolean,
): Promise<ApiSuccess<T>> {
  const { body, auth = true, headers, ...init } = options;
  const finalHeaders = new Headers(headers);

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData) {
    finalHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = await getAuthToken(isRetry);
    finalHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: finalHeaders,
      body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Cannot reach the PixelMart server. Check your connection and try again.");
  }

  const payload = (await response.json().catch(() => null)) as
    | (ApiSuccess<T> & { message?: string; errors?: unknown })
    | null;

  if (!response.ok || !payload?.success) {
    if (response.status === 401 && auth && !isRetry) {
      clearTokenCache();
      return request<T>(path, options, true);
    }
    throw new ApiError(
      response.status,
      payload?.message ?? "Something went wrong. Please try again.",
      payload?.errors,
    );
  }

  return payload;
}

/** Fetch JSON from the Express API, attaching the current user's Bearer JWT. */
export function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<ApiSuccess<T>> {
  return request<T>(path, options, false);
}

export async function getMyProfile(): Promise<PublicUser> {
  const response = await apiFetch<{ user: PublicUser }>("/api/users/me");
  return response.data.user;
}

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
