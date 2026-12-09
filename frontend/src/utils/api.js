export const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://10.61.15.57:5000"
).replace(/\/$/, "");

export function mediaUrl(url) {
  if (!url) return null;

  // Resolve new relative upload paths using the current backend address.
  if (url.startsWith("/")) {
    return `${API_BASE}${url}`;
  }

  // Also fix old upload URLs that may contain the backend's previous IP.
  try {
    const parsed = new URL(url);

    if (parsed.pathname.startsWith("/uploads/")) {
      return `${API_BASE}${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
  } catch {
    // Keep non-URL values unchanged.
  }

  return url;
}

export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}