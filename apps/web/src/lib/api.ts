const API_BASE = "http://localhost:3001";

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function errorMessage(error: unknown, fallback: string): string {
  if (typeof error === "string" && error) return error;
  if (error && typeof error === "object") {
    const { formErrors, fieldErrors } = error as {
      formErrors?: unknown;
      fieldErrors?: unknown;
    };
    const parts: string[] = [];
    if (Array.isArray(formErrors)) {
      parts.push(...formErrors.filter((m): m is string => typeof m === "string"));
    }
    if (fieldErrors && typeof fieldErrors === "object") {
      for (const [field, msgs] of Object.entries(fieldErrors)) {
        if (Array.isArray(msgs) && msgs.length) {
          parts.push(`${field}: ${msgs.join(", ")}`);
        }
      }
    }
    if (parts.length) return parts.join("; ");
  }
  return fallback;
}

export const UNAUTHORIZED_EVENT = "auth:unauthorized";

function getToken(): string | null {
  return localStorage.getItem("auth_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (options.body != null) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (
    response.status === 401 &&
    token &&
    path !== "/auth/login" &&
    path !== "/auth/register"
  ) {
    // The session is dead. Only drop the token this request used, never a newer one.
    if (getToken() === token) {
      localStorage.removeItem("auth_token");
    }
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      errorMessage(body.error, `Request failed: ${response.status}`),
    );
  }

  const text = await response.text();
  if (response.status === 204 || !text) return undefined as T;
  return JSON.parse(text) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

export { ApiError };
