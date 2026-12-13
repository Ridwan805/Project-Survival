// Small helpers the admin pages use to talk to the backend.
// Same address the dashboard uses; set VITE_API_URL to change it.
export const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1";

async function request(method, path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export const getJson = (path) => request("GET", path);
export const patchJson = (path, body) => request("PATCH", path, body);

// "December 8, 2026"
export function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// A company manager's companyId can be a plain id or a populated object.
export function idOf(value) {
  return value && typeof value === "object" ? value._id : value;
}