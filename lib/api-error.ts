// lib/api-error.ts
export interface ApiErrorBundle {
  id: number;
  name: string;
  roles?: string[];
}

export interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: {
      usage?: Record<string, number>;
      bundles?: ApiErrorBundle[];
    };
  };
  message?: string;
}

function bodyOf(error: unknown): ApiErrorBody | undefined {
  return (error as { response?: { data?: ApiErrorBody } })?.response?.data;
}

export function getApiErrorCode(error: unknown): string | null {
  return bodyOf(error)?.error?.code ?? null;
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

export function getApiErrorBundles(error: unknown): ApiErrorBundle[] | null {
  return bodyOf(error)?.error?.details?.bundles ?? null;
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
  if (usage) {
    const parts = Object.entries(usage)
      .filter(([, count]) => count > 0)
      .map(([key, count]) => `${key}: ${count}`);
    if (parts.length) return `${message} (${parts.join("، ")})`;
  }
  const bundles = getApiErrorBundles(error);
  if (bundles?.length) {
    return `${message} (${bundles.map((bundle) => bundle.name).join("، ")})`;
  }
  return message;
}
