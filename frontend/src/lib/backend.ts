const DEFAULT_API_URL = "http://localhost:5000/api/v1";

/** Browser base URL for the systivora-backend API (admin screens only). */
export const ADMIN_API_URL = String(import.meta.env["VITE_API_URL"] ?? DEFAULT_API_URL).replace(
  /\/+$/,
  "",
);

const TOKEN_KEY = "systivora.admin.token";

export type AdminProfile = { id: string; name: string; email: string; role: string };

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
};

type Envelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: { pagination?: PageMeta };
  errors?: { field: string; message: string }[];
};

export class ApiError extends Error {
  status: number;
  fields: Record<string, string>;
  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window !== "undefined") window.localStorage.removeItem(TOKEN_KEY);
}

const fieldsOf = (errors: Envelope<unknown>["errors"]) =>
  Object.fromEntries((errors ?? []).map((e) => [e.field, e.message]));

export async function adminRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; form?: FormData; signal?: AbortSignal } = {},
): Promise<T> {
  return (await adminRequestPage<T>(path, options)).data;
}

export async function adminRequestPage<T>(
  path: string,
  options: { method?: string; body?: unknown; form?: FormData; signal?: AbortSignal } = {},
): Promise<{ data: T; pagination?: PageMeta }> {
  const token = getToken();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
    signal: options.signal ?? AbortSignal.timeout(30_000),
  };
  if (options.form) init.body = options.form;
  else if (options.body !== undefined) init.body = JSON.stringify(options.body);

  let response: Response;
  try {
    response = await fetch(`${ADMIN_API_URL}${path}`, init);
  } catch {
    throw new ApiError(0, "Cannot reach the API. Is systivora-backend running?");
  }

  const payload = (await response.json().catch(() => null)) as Envelope<T> | null;
  if (response.status === 401) clearToken();
  if (!response.ok || !payload?.success) {
    throw new ApiError(
      response.status,
      payload?.message ?? `Request failed (${response.status})`,
      fieldsOf(payload?.errors),
    );
  }
  if (payload.meta?.pagination) return { data: payload.data, pagination: payload.meta.pagination };
  return { data: payload.data };
}

export async function adminList<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
  pageSize = 100,
): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; page <= 20; page++) {
    const query = new URLSearchParams({ page: String(page), limit: String(pageSize) });
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") query.set(key, String(value));
    }
    const result = await adminRequestPage<T[]>(`${path}?${query}`);
    all.push(...result.data);
    if (page >= (result.pagination?.totalPages ?? 1) || result.data.length === 0) break;
  }
  return all;
}

export async function login(email: string, password: string): Promise<AdminProfile> {
  const result = await adminRequest<{ token: string; admin: AdminProfile }>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  setToken(result.token);
  return result.admin;
}

export async function logout() {
  try {
    await adminRequest<null>("/auth/logout", { method: "POST" });
  } finally {
    clearToken();
  }
}

export function me() {
  return adminRequest<AdminProfile>("/auth/me");
}

export function requestPasswordReset(email: string) {
  return adminRequest<{ message: string }>("/auth/forgot-password", {
    method: "POST",
    body: { email },
  });
}

export function resetAdminPassword(email: string, token: string, newPassword: string) {
  return adminRequest<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: { email, token, newPassword },
  });
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const result = await adminRequest<{ token: string }>("/auth/change-password", {
    method: "PATCH",
    body: { currentPassword, newPassword },
  });
  if (result?.token) setToken(result.token);
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const form = new FormData();
  form.set("folder", folder);
  form.set("file", file);
  const result = await adminRequest<{ url: string }>("/admin/media/image", {
    method: "POST",
    form,
  });
  return result.url;
}

export async function uploadVideoFile(file: File, folder: string): Promise<string> {
  const form = new FormData();
  form.set("folder", folder);
  form.set("file", file);
  const result = await adminRequest<{ url: string }>("/admin/media/video", {
    method: "POST",
    form,
  });
  return result.url;
}
