let csrf = "";
export async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(options.method && options.method !== "GET"
        ? { "x-csrf-token": csrf }
        : {}),
      ...options.headers,
    },
  });
  const data = await response
    .json()
    .catch(() => ({
      error: "The server is unavailable. Please try again later.",
    }));
  if (!response.ok) throw new Error(data.error || "Request failed");
  if (data.csrf) csrf = data.csrf;
  return data;
}
export const write = (path, method, data) =>
  api(path, { method, body: JSON.stringify(data) });
