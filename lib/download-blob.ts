// lib/download-blob.ts
/** Triggers a browser download for a blob, honoring the server filename. */
export function downloadBlob(
  blob: Blob,
  fallbackName: string,
  disposition?: string
) {
  const match = disposition?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  const fileName = match?.[1] ? decodeURIComponent(match[1]) : fallbackName;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
