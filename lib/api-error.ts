// lib/api-error.ts
export interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: { usage?: Record<string, number> };
  };
  message?: string;
}

function bodyOf(error: unknown): ApiErrorBody | undefined {
  return (error as { response?: { data?: ApiErrorBody } })?.response?.data;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "خطایی رخ داد. دوباره تلاش کنید."
): string {
  const body = bodyOf(error);
  return body?.error?.message ?? body?.message ?? fallback;
}

export function getApiErrorUsage(
  error: unknown
): Record<string, number> | null {
  return bodyOf(error)?.error?.details?.usage ?? null;
}

/**
 * Field-level validation messages from a Laravel `422` (`errors` map).
 * Returns the first message per field, keyed by the request field name.
 */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  const errors = (
    error as {
      response?: {
        data?: { errors?: Record<string, string[] | string> };
      };
    }
  )?.response?.data?.errors;
  if (!errors) return {};
  return Object.fromEntries(
    Object.entries(errors).map(([field, value]) => [
      field,
      Array.isArray(value) ? (value[0] ?? "") : value,
    ])
  );
}

/** True when the API rejected the call with `404 Not Found`. */
export function isApiNotFound(error: unknown): boolean {
  return (
    (error as { response?: { status?: number } })?.response?.status === 404
  );
}

/** Message plus the blocking usage counts from a `409 resource_in_use`. */
export function formatApiError(
  error: unknown,
  fallback?: string
): string {
  const message = getApiErrorMessage(error, fallback);
  const usage = getApiErrorUsage(error);
  if (!usage) return message;
  const parts = Object.entries(usage)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => `${key}: ${count}`);
  return parts.length ? `${message} (${parts.join("، ")})` : message;
}
